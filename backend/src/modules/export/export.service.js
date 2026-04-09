import fs from "fs";
import path from "path";
import { buffer as streamToBuffer } from "node:stream/consumers";
import AdmZip from "adm-zip";
import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { ERROR_CODES } from "../../shared/errors/error-codes.js";
import { ideaRepo as defaultIdeaRepo } from "../ideas/idea.repo.fixed.js";
import { commentRepo as defaultCommentRepo } from "../ideas/comment.repo.js";
import { voteRepo as defaultVoteRepo } from "../ideas/vote.repo.js";
import { attachmentRepo as defaultAttachmentRepo } from "../ideas/attachment.repo.js";
import { attachmentStorage as defaultAttachmentStorage } from "../ideas/attachment.storage.js";
import { academicYearRepo as defaultAcademicYearRepo } from "../governance/academic-year.repo.js";
import { staffRepo as defaultStaffRepo } from "../organizational-directory/staff.repo.js";
import { ClosureService } from "../governance/closure.service.js";

function normalizeAcademicYearId(academicYearId) {
  if (!mongoose.isValidObjectId(academicYearId)) {
    throw AppError.badRequest("Academic year id khong hop le.", { academicYearId }, "INVALID_IDENTIFIER");
  }

  return String(academicYearId);
}

function extractIdentifier(value) {
  if (!value) {
    return null;
  }

  if (value instanceof mongoose.Types.ObjectId) {
    return value.toString();
  }

  if (Buffer.isBuffer(value)) {
    if (value.length === 12) {
      return new mongoose.Types.ObjectId(value).toString();
    }
    return value.toString("hex");
  }

  if (typeof value === "object" && value.id) {
    return String(value.id);
  }
  if (typeof value === "object" && value._id) {
    return String(value._id);
  }
  if (typeof value === "object" && typeof value.toHexString === "function") {
    return value.toHexString();
  }
  if (typeof value === "object" && typeof value.$oid === "string") {
    return value.$oid;
  }
  if (typeof value === "object" && value.buffer) {
    try {
      const normalizedBuffer = Buffer.isBuffer(value.buffer)
        ? value.buffer
        : Buffer.from(value.buffer);
      if (normalizedBuffer.length === 12) {
        return new mongoose.Types.ObjectId(normalizedBuffer).toString();
      }
      return normalizedBuffer.toString("hex");
    } catch {
      // fallback below
    }
  }

  return String(value);
}

function escapeCsv(value) {
  const raw = String(value ?? "");
  if (/[",\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

function buildCsv(headers, rows) {
  const headerLine = headers.map(escapeCsv).join(",");
  const body = rows.map((row) => headers.map((h) => escapeCsv(row[h])).join(",")).join("\n");
  return `${headerLine}\n${body}`;
}

function sanitizeZipEntryName(name) {
  const sanitized = path
    .basename(String(name ?? ""))
    .replace(/[\\/:*?"<>|]+/g, "-")
    .trim();

  return sanitized || "attachment";
}

function readRefField(value, fieldName, fallback = "") {
  if (!value) {
    return fallback;
  }
  if (typeof value === "object") {
    const direct = value[fieldName];
    if (direct !== undefined && direct !== null) {
      return String(direct);
    }
  }
  return fallback;
}

export class ExportService {
  constructor({
    ideaRepo = defaultIdeaRepo,
    commentRepo = defaultCommentRepo,
    voteRepo = defaultVoteRepo,
    attachmentRepo = defaultAttachmentRepo,
    attachmentStorage = defaultAttachmentStorage,
    academicYearRepo = defaultAcademicYearRepo,
    staffRepo = defaultStaffRepo,
    closureService = new ClosureService(),
  } = {}) {
    this.ideaRepo = ideaRepo;
    this.commentRepo = commentRepo;
    this.voteRepo = voteRepo;
    this.attachmentRepo = attachmentRepo;
    this.attachmentStorage = attachmentStorage;
    this.academicYearRepo = academicYearRepo;
    this.staffRepo = staffRepo;
    this.closureService = closureService;
  }

  async ensureExportAllowed(academicYearId, actor = null) {
    const academicYear = await this.academicYearRepo.findById(academicYearId);
    if (!academicYear) {
      throw AppError.notFound("Khong tim thay academic year.", { id: academicYearId }, "ACADEMIC_YEAR_NOT_FOUND");
    }

    const actorRole = String(actor?.role ?? "").trim().toUpperCase();
    if (actorRole === "ADMIN") {
      return;
    }

    const isExportAllowed = await this.closureService.isExportAllowedForAcademicYear(academicYearId);
    if (!isExportAllowed) {
      throw AppError.forbidden(
        "Chua den thoi diem export du lieu.",
        { academicYearId },
        ERROR_CODES.EXPORT_NOT_READY
      );
    }
  }

  async exportAcademicYearIdeasCsv(academicYearId, actor = null) {
    const normalizedAcademicYearId = normalizeAcademicYearId(academicYearId);
    await this.ensureExportAllowed(normalizedAcademicYearId, actor);

    const ideas = await this.ideaRepo.findByAcademicYear(normalizedAcademicYearId);
    const rows = await Promise.all(
      ideas.map(async (idea) => {
        const id = extractIdentifier(idea?.id ?? idea?._id);
        const [commentsCount, voteSummary] = await Promise.all([
          this.commentRepo.countByIdeaId(id),
          this.voteRepo.summarizeByIdeaId(id),
        ]);

        return {
          ideaId: id,
          title: idea?.title || "",
          description: idea?.description || "",
          isAnonymous: Boolean(idea?.isAnonymous),
          academicYearId: extractIdentifier(idea?.academicYearId),
          academicYearName: readRefField(idea?.academicYearId, "name"),
          categoryId: extractIdentifier(idea?.categoryId),
          categoryName: readRefField(idea?.categoryId, "name"),
          departmentId: extractIdentifier(idea?.departmentId),
          departmentCode: readRefField(idea?.departmentId, "code"),
          departmentName: readRefField(idea?.departmentId, "name"),
          authorId: extractIdentifier(idea?.authorId),
          authorDisplayName: readRefField(idea?.authorId, "displayName"),
          authorRole: readRefField(idea?.authorId, "role"),
          createdAt: idea?.createdAt ? new Date(idea.createdAt).toISOString() : "",
          updatedAt: idea?.updatedAt ? new Date(idea.updatedAt).toISOString() : "",
          viewCount: Number(idea?.viewCount ?? 0),
          attachmentCount: Number(idea?.attachmentCount ?? 0),
          commentsCount: Number(commentsCount ?? 0),
          upVotesCount: Number(voteSummary?.upCount ?? 0),
          downVotesCount: Number(voteSummary?.downCount ?? 0),
          popularityScore: Number(voteSummary?.score ?? 0),
        };
      })
    );

    const headers = [
      "ideaId",
      "title",
      "description",
      "isAnonymous",
      "academicYearId",
      "academicYearName",
      "categoryId",
      "categoryName",
      "departmentId",
      "departmentCode",
      "departmentName",
      "authorId",
      "authorDisplayName",
      "authorRole",
      "createdAt",
      "updatedAt",
      "viewCount",
      "attachmentCount",
      "commentsCount",
      "upVotesCount",
      "downVotesCount",
      "popularityScore",
    ];

    return {
      filename: `ideas-export-${normalizedAcademicYearId}.csv`,
      csv: buildCsv(headers, rows),
    };
  }

  async exportAcademicYearDocumentsZip(academicYearId, actor = null) {
    const normalizedAcademicYearId = normalizeAcademicYearId(academicYearId);
    await this.ensureExportAllowed(normalizedAcademicYearId, actor);

    const ideas = await this.ideaRepo.findByAcademicYear(normalizedAcademicYearId);
    const ideaIds = ideas.map((idea) => extractIdentifier(idea?.id ?? idea?._id)).filter(Boolean);
    const attachments = ideaIds.length > 0 ? await this.attachmentRepo.findByIdeaIds(ideaIds) : [];
    const zip = new AdmZip();
    const attachmentCountByIdeaId = new Map();

    for (const attachment of attachments) {
      const attachmentId = extractIdentifier(attachment?.id ?? attachment?._id);
      const ideaId = extractIdentifier(attachment?.ideaId);
      const source = await this.attachmentStorage.resolveDownloadSource(attachment?.storagePath);

      if (!source) {
        console.warn("Skipping attachment during ZIP export because file is unavailable.", {
          academicYearId: normalizedAcademicYearId,
          attachmentId,
          ideaId,
          storagePath: attachment?.storagePath ?? null,
        });
        continue;
      }

      const nextAttachmentIndex = (attachmentCountByIdeaId.get(ideaId) ?? 0) + 1;
      attachmentCountByIdeaId.set(ideaId, nextAttachmentIndex);

      const zipFolderPath = `idea-${ideaId}`;
      const zipFileName = `${String(nextAttachmentIndex).padStart(2, "0")}-${sanitizeZipEntryName(
        attachment?.originalName
      )}`;

      if (source.driver === "local" && source.filePath && fs.existsSync(source.filePath)) {
        zip.addLocalFile(source.filePath, zipFolderPath, zipFileName);
      } else if (source.stream) {
        const fileBuffer = await streamToBuffer(source.stream);
        zip.addFile(path.posix.join(zipFolderPath, zipFileName), fileBuffer);
      }
    }

    return {
      filename: `documents-export-${normalizedAcademicYearId}.zip`,
      buffer: zip.toBuffer(),
    };
  }

  async exportAcademicYearCommentsCsv(academicYearId, actor = null) {
    const normalizedAcademicYearId = normalizeAcademicYearId(academicYearId);
    await this.ensureExportAllowed(normalizedAcademicYearId, actor);

    const ideas = await this.ideaRepo.findByAcademicYear(normalizedAcademicYearId);
    const ideaIds = ideas.map((idea) => extractIdentifier(idea?.id ?? idea?._id)).filter(Boolean);
    const comments = ideaIds.length > 0 ? await this.commentRepo.findByIdeaIds(ideaIds) : [];
    const ideasById = new Map(ideas.map((idea) => [extractIdentifier(idea?.id ?? idea?._id), idea]));
    const commentsById = new Map(comments.map((comment) => [extractIdentifier(comment?.id ?? comment?._id), comment]));

    const rows = comments.map((comment) => {
      const commentId = extractIdentifier(comment?.id ?? comment?._id);
      const ideaId = extractIdentifier(comment?.ideaId);
      const parentCommentId = extractIdentifier(comment?.parentCommentId);
      const parentComment = parentCommentId ? commentsById.get(parentCommentId) : null;
      const idea = ideaId ? ideasById.get(ideaId) : null;

      return {
        commentId,
        ideaId,
        ideaTitle: idea?.title ?? "",
        ideaCategoryName: readRefField(idea?.categoryId, "name"),
        ideaDepartmentCode: readRefField(idea?.departmentId, "code"),
        ideaDepartmentName: readRefField(idea?.departmentId, "name"),
        ideaAcademicYearName: readRefField(idea?.academicYearId, "name"),
        authorId: extractIdentifier(comment?.authorId),
        authorName: comment?.authorId?.displayName ?? "",
        authorEmail: readRefField(comment?.authorId, "email"),
        authorRole: readRefField(comment?.authorId, "role"),
        content: comment?.content ?? "",
        isAnonymous: Boolean(comment?.isAnonymous),
        parentCommentId,
        parentCommentContent: parentComment?.content ?? "",
        createdAt: comment?.createdAt ? new Date(comment.createdAt).toISOString() : "",
        updatedAt: comment?.updatedAt ? new Date(comment.updatedAt).toISOString() : "",
      };
    });

    const headers = [
      "commentId",
      "ideaId",
      "ideaTitle",
      "ideaCategoryName",
      "ideaDepartmentCode",
      "ideaDepartmentName",
      "ideaAcademicYearName",
      "authorId",
      "authorName",
      "authorEmail",
      "authorRole",
      "content",
      "isAnonymous",
      "parentCommentId",
      "parentCommentContent",
      "createdAt",
      "updatedAt",
    ];

    return {
      filename: `comments-export-${normalizedAcademicYearId}.csv`,
      csv: buildCsv(headers, rows),
    };
  }

  async exportAcademicYearUsersCsv(academicYearId, actor = null) {
    const normalizedAcademicYearId = normalizeAcademicYearId(academicYearId);
    await this.ensureExportAllowed(normalizedAcademicYearId, actor);

    const users = await this.staffRepo.findAllForExport();
    const rows = users.map((user) => ({
      userId: extractIdentifier(user?.id ?? user?._id),
      email: user?.email ?? "",
      displayName: user?.displayName ?? "",
      role: user?.role ?? "",
      status: user?.status ?? "",
      departmentId: extractIdentifier(user?.departmentId),
      departmentCode: user?.departmentId?.code ?? "",
      departmentName: user?.departmentId?.name ?? "",
      createdAt: user?.createdAt ? new Date(user.createdAt).toISOString() : "",
      updatedAt: user?.updatedAt ? new Date(user.updatedAt).toISOString() : "",
    }));

    const headers = [
      "userId",
      "email",
      "displayName",
      "role",
      "status",
      "departmentId",
      "departmentCode",
      "departmentName",
      "createdAt",
      "updatedAt",
    ];

    return {
      filename: `users-export-${normalizedAcademicYearId}.csv`,
      csv: buildCsv(headers, rows),
    };
  }
}
