import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { reportRepo as defaultReportRepo } from "./report.repo.js";
import { ideaRepo as defaultIdeaRepo } from "../ideas/idea.repo.fixed.js";
import { commentRepo as defaultCommentRepo } from "../ideas/comment.repo.js";
import { attachmentRepo as defaultAttachmentRepo } from "../ideas/attachment.repo.js";
import { ClosureService } from "../governance/closure.service.js";
import { ERROR_CODES } from "../../shared/errors/error-codes.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function normalizeActorId(actor) {
  const actorId = String(actor?.id ?? actor?.userId ?? "").trim();
  if (!actorId || !mongoose.isValidObjectId(actorId)) {
    throw AppError.unauthorized("Ban chua dang nhap.", null, "AUTH_UNAUTHORIZED");
  }
  return actorId;
}

function parsePositiveInteger(value, fallback) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) return fallback;
  return n;
}

function normalizeReason(value) {
  const normalized = String(value || "").trim();
  if (!normalized) {
    throw AppError.badRequest("Truong reason la bat buoc.", { field: "reason" }, "VALIDATION_ERROR");
  }
  return normalized.slice(0, 200);
}

function normalizeDetails(value) {
  const normalized = String(value || "").trim();
  return normalized ? normalized.slice(0, 1000) : null;
}

function normalizeStatus(value) {
  if (!value) return undefined;
  const normalized = String(value).trim().toUpperCase();
  if (!["OPEN", "RESOLVED"].includes(normalized)) {
    throw AppError.badRequest("Status khong hop le.", { status: value }, "VALIDATION_ERROR");
  }
  return normalized;
}

function normalizeAction(value) {
  const normalized = String(value || "").trim().toUpperCase();
  if (!["DISMISS", "DELETE_IDEA", "DELETE_COMMENT"].includes(normalized)) {
    throw AppError.badRequest("Resolution action khong hop le.", { action: value }, "VALIDATION_ERROR");
  }
  return normalized;
}

export class ReportService {
  constructor({
    reportRepo = defaultReportRepo,
    ideaRepo = defaultIdeaRepo,
    commentRepo = defaultCommentRepo,
    attachmentRepo = defaultAttachmentRepo,
    closureService = new ClosureService(),
  } = {}) {
    this.reportRepo = reportRepo;
    this.ideaRepo = ideaRepo;
    this.commentRepo = commentRepo;
    this.attachmentRepo = attachmentRepo;
    this.closureService = closureService;
  }

  async ensureIdeaAcademicYearActive(idea, action) {
    const academicYearId = String(idea?.academicYearId?._id ?? idea?.academicYearId ?? "").trim();
    if (!academicYearId) {
      throw AppError.badRequest("Idea thieu academic year.", { ideaId: String(idea?.id ?? idea?._id ?? "") });
    }
    await this.closureService.ensureAcademicYearActiveOrThrow(academicYearId, {
      message: "Academic year cua idea nay dang INACTIVE, khong the report.",
      code: ERROR_CODES.ACADEMIC_YEAR_INACTIVE,
      details: { ideaId: String(idea?.id ?? idea?._id ?? ""), action },
    });
  }

  async reportIdea(ideaId, payload = {}, actor = null) {
    const reporterId = normalizeActorId(actor);
    if (!mongoose.isValidObjectId(ideaId)) {
      throw AppError.badRequest("Idea id khong hop le.", { ideaId }, "INVALID_IDENTIFIER");
    }
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) {
      throw AppError.notFound("Khong tim thay idea.", { ideaId }, "IDEA_NOT_FOUND");
    }
    await this.ensureIdeaAcademicYearActive(idea, "REPORT_IDEA");

    const created = await this.reportRepo.create({
      targetType: "IDEA",
      targetId: ideaId,
      ideaId,
      reportedBy: reporterId,
      reason: normalizeReason(payload.reason),
      details: normalizeDetails(payload.details),
    });
    return created;
  }

  async reportComment(ideaId, commentId, payload = {}, actor = null) {
    const reporterId = normalizeActorId(actor);
    if (!mongoose.isValidObjectId(commentId) || !mongoose.isValidObjectId(ideaId)) {
      throw AppError.badRequest("Identifier khong hop le.", null, "INVALID_IDENTIFIER");
    }

    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) {
      throw AppError.notFound("Khong tim thay idea.", { ideaId }, "IDEA_NOT_FOUND");
    }
    await this.ensureIdeaAcademicYearActive(idea, "REPORT_COMMENT");

    const comment = await this.commentRepo.findById(commentId);
    if (!comment || String(comment.ideaId) !== String(ideaId)) {
      throw AppError.notFound("Khong tim thay comment.", { commentId }, "COMMENT_NOT_FOUND");
    }

    const created = await this.reportRepo.create({
      targetType: "COMMENT",
      targetId: commentId,
      ideaId,
      commentId,
      reportedBy: reporterId,
      reason: normalizeReason(payload.reason),
      details: normalizeDetails(payload.details),
    });
    return created;
  }

  async listReports(query = {}) {
    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const limit = Math.min(parsePositiveInteger(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
    const status = normalizeStatus(query.status);
    return this.reportRepo.findAll({ page, limit, status });
  }

  async resolveReport(reportId, payload = {}, actor = null) {
    const resolverId = normalizeActorId(actor);
    if (!mongoose.isValidObjectId(reportId)) {
      throw AppError.badRequest("Report id khong hop le.", { reportId }, "INVALID_IDENTIFIER");
    }
    const action = normalizeAction(payload.action);
    const report = await this.reportRepo.findById(reportId);
    if (!report) {
      throw AppError.notFound("Khong tim thay report.", { reportId }, "REPORT_NOT_FOUND");
    }
    if (report.status === "RESOLVED") {
      return report;
    }

    if (action === "DELETE_IDEA" && report.ideaId) {
      await Promise.all([
        this.attachmentRepo.deleteByIdeaId(String(report.ideaId)),
        this.ideaRepo.deleteById(String(report.ideaId)),
      ]);
    }
    if (action === "DELETE_COMMENT" && report.commentId) {
      await this.commentRepo.deleteById(String(report.commentId));
    }

    return this.reportRepo.updateById(reportId, {
      status: "RESOLVED",
      resolutionAction: action,
      resolvedBy: resolverId,
      resolvedAt: new Date(),
    });
  }
}
