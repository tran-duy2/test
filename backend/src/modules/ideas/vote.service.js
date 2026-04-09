import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { voteRepo as defaultVoteRepo } from "./vote.repo.js";
import { ideaRepo as defaultIdeaRepo } from "./idea.repo.fixed.js";
import { staffRepo as defaultStaffRepo } from "../organizational-directory/staff.repo.js";
import { ClosureService } from "../governance/closure.service.js";
import { ERROR_CODES } from "../../shared/errors/error-codes.js";

function normalizeIdeaId(ideaId) {
  if (!mongoose.isValidObjectId(ideaId)) {
    throw AppError.badRequest("Idea id khong hop le.", { id: ideaId }, "INVALID_IDENTIFIER");
  }

  return String(ideaId);
}

function normalizeVoteType(type) {
  const normalizedType = String(type || "").trim().toUpperCase();

  if (!["UP", "DOWN"].includes(normalizedType)) {
    throw AppError.badRequest(
      "Truong type phai la UP hoac DOWN.",
      { field: "type", value: type ?? null },
      "INVALID_VOTE_TYPE"
    );
  }

  return normalizedType;
}

function normalizeVoterId(voterContext) {
  const voterId = String(voterContext?.id ?? voterContext?.userId ?? "").trim();

  if (!voterId) {
    throw AppError.unauthorized("Ban chua dang nhap.", null, "AUTH_UNAUTHORIZED");
  }

  if (!mongoose.isValidObjectId(voterId)) {
    throw AppError.unauthorized("Thong tin nguoi dung khong hop le.", { voterId }, "AUTH_UNAUTHORIZED");
  }

  return voterId;
}

function isDuplicateKeyError(error) {
  return error?.code === 11000;
}

export class VoteService {
  constructor({
    voteRepo = defaultVoteRepo,
    ideaRepo = defaultIdeaRepo,
    staffRepo = defaultStaffRepo,
    closureService = new ClosureService(),
  } = {}) {
    this.voteRepo = voteRepo;
    this.ideaRepo = ideaRepo;
    this.staffRepo = staffRepo;
    this.closureService = closureService;
  }

  formatVoteState(ideaId, vote, summary = {}) {
    const score = Number(summary.score ?? 0);
    return {
      ideaId: String(ideaId),
      myVote: vote?.type ?? null,
      upVotesCount: Number(summary.upCount ?? 0),
      downVotesCount: Number(summary.downCount ?? 0),
      score,
      popularityScore: score,
    };
  }

  async ensureActiveStaff(voterId) {
    const staff = await this.staffRepo.findById(voterId);

    if (!staff) {
      throw AppError.notFound("Khong tim thay staff.", { id: voterId }, "STAFF_NOT_FOUND");
    }

    if (staff.status && staff.status !== "ACTIVE") {
      throw AppError.forbidden(
        "Tai khoan khong o trang thai hoat dong.",
        { staffId: voterId, status: staff.status },
        "STAFF_INACTIVE"
      );
    }
  }

  async ensureIdeaExists(ideaId) {
    const idea = await this.ideaRepo.findById(ideaId);

    if (!idea) {
      throw AppError.notFound("Khong tim thay idea.", { id: ideaId }, "IDEA_NOT_FOUND");
    }

    return idea;
  }

  async ensureIdeaAcademicYearActive(idea, action = "VOTE_IDEA") {
    const academicYearId = String(idea?.academicYearId?._id ?? idea?.academicYearId ?? "").trim();
    if (!academicYearId) {
      throw AppError.badRequest("Idea thieu academic year.", { ideaId: String(idea?.id ?? idea?._id ?? "") });
    }
    await this.closureService.ensureAcademicYearActiveOrThrow(academicYearId, {
      message: "Academic year cua idea nay dang INACTIVE, khong the vote.",
      code: ERROR_CODES.ACADEMIC_YEAR_INACTIVE,
      details: { ideaId: String(idea?.id ?? idea?._id ?? ""), action },
    });
  }

  async setVote(ideaId, voterContext, type) {
    const normalizedIdeaId = normalizeIdeaId(ideaId);
    const normalizedType = normalizeVoteType(type);
    const voterId = normalizeVoterId(voterContext);

    await this.ensureActiveStaff(voterId);
    const idea = await this.ensureIdeaExists(normalizedIdeaId);
    await this.ensureIdeaAcademicYearActive(idea, "SET_VOTE");

    let currentVote = await this.voteRepo.findByIdeaAndVoter(normalizedIdeaId, voterId);

    if (!currentVote) {
      try {
        currentVote = await this.voteRepo.createVote({
          ideaId: normalizedIdeaId,
          voterId,
          type: normalizedType,
        });
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }

        currentVote = await this.voteRepo.findByIdeaAndVoter(normalizedIdeaId, voterId);

        if (!currentVote) {
          throw error;
        }
      }
    }

    let effectiveVote = currentVote;

    if (currentVote.type !== normalizedType) {
      effectiveVote = await this.voteRepo.updateVoteType(currentVote.id ?? currentVote._id, normalizedType);
    }

    const summary = await this.voteRepo.summarizeByIdeaId(normalizedIdeaId);

    return this.formatVoteState(normalizedIdeaId, effectiveVote, summary);
  }
}
