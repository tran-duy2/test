import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { ERROR_CODES } from "../../shared/errors/error-codes.js";
import { commentRepo as defaultCommentRepo } from "./comment.repo.js";
import { ideaRepo as defaultIdeaRepo } from "./idea.repo.fixed.js";
import { staffRepo as defaultStaffRepo } from "../organizational-directory/staff.repo.js";
import { ClosureService } from "../governance/closure.service.js";

const CONTENT_MAX_LENGTH = 2000;
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const DEFAULT_LATEST_LIMIT = 5;
const MAX_LIMIT = 50;
const ANONYMOUS_VIEWER_ROLES = new Set(["ADMIN"]);

function normalizeIdeaId(ideaId) {
  if (!mongoose.isValidObjectId(ideaId)) {
    throw AppError.badRequest("Idea id khong hop le.", { id: ideaId }, "INVALID_IDENTIFIER");
  }

  return String(ideaId);
}

function normalizeCommentId(commentId) {
  if (!mongoose.isValidObjectId(commentId)) {
    throw AppError.badRequest("Comment id khong hop le.", { id: commentId }, "INVALID_IDENTIFIER");
  }
  return String(commentId);
}

function normalizeActorId(actor) {
  const actorId = String(actor?.id ?? actor?.userId ?? "").trim();

  if (!actorId) {
    throw AppError.unauthorized("Ban chua dang nhap.", null, "AUTH_UNAUTHORIZED");
  }

  if (!mongoose.isValidObjectId(actorId)) {
    throw AppError.unauthorized("Thong tin nguoi dung khong hop le.", { actorId }, "AUTH_UNAUTHORIZED");
  }

  return actorId;
}

function normalizeRequiredText(value, field, { maxLength } = {}) {
  if (value === undefined || value === null) {
    throw AppError.badRequest(`Truong ${field} la bat buoc.`, { field }, "VALIDATION_ERROR");
  }

  const normalized = String(value).replace(/\s+/g, " ").trim();

  if (!normalized) {
    throw AppError.badRequest(`Truong ${field} khong duoc de trong.`, { field }, "VALIDATION_ERROR");
  }

  if (maxLength && normalized.length > maxLength) {
    throw AppError.badRequest(
      `Truong ${field} khong duoc vuot qua ${maxLength} ky tu.`,
      { field, maxLength },
      "VALIDATION_ERROR"
    );
  }

  return normalized;
}

function normalizeBoolean(value, field, defaultValue = false) {
  if (value === undefined) {
    return defaultValue;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw AppError.badRequest(`Truong ${field} phai la boolean.`, { field, value }, "VALIDATION_ERROR");
}

function parsePositiveInteger(value, fallback) {
  const numericValue = Number(value);

  if (!Number.isInteger(numericValue) || numericValue <= 0) {
    return fallback;
  }

  return numericValue;
}

function toPlainObject(document) {
  if (!document) {
    return null;
  }

  if (typeof document.toJSON === "function") {
    return document.toJSON();
  }

  const plain = { ...document };

  if (plain._id && !plain.id) {
    plain.id = String(plain._id);
  }

  delete plain._id;

  return plain;
}

function extractIdentifier(value) {
  if (!value) {
    return null;
  }

  if (mongoose.isValidObjectId(value)) {
    return String(value);
  }

  if (typeof value === "object" && value.id) {
    return String(value.id);
  }

  if (typeof value === "object" && value._id) {
    return String(value._id);
  }

  return String(value);
}

export class CommentService {
  constructor({
    commentRepo = defaultCommentRepo,
    ideaRepo = defaultIdeaRepo,
    staffRepo = defaultStaffRepo,
    closureService = new ClosureService(),
    mailerService = null,
    notificationService = null,
  } = {}) {
    this.commentRepo = commentRepo;
    this.ideaRepo = ideaRepo;
    this.staffRepo = staffRepo;
    this.closureService = closureService;
    this.mailerService = mailerService;
    this.notificationService = notificationService;
  }

  canRevealAnonymousIdentity(viewerContext) {
    const viewerRole = String(viewerContext?.role ?? "").trim();
    return ANONYMOUS_VIEWER_ROLES.has(viewerRole);
  }

  serializeAuthor(author, viewerContext, isAnonymous = false) {
    if (isAnonymous && !this.canRevealAnonymousIdentity(viewerContext)) {
      return {
        displayName: "Anonymous",
      };
    }

    const plain = toPlainObject(author);

    if (!plain) {
      return null;
    }

    return {
      id: extractIdentifier(plain.id),
      displayName: plain.displayName ?? null,
      role: plain.role ?? null,
    };
  }

  serializeComment(comment, viewerContext = null) {
    const plain = toPlainObject(comment);

    return {
      id: extractIdentifier(plain?.id),
      ideaId: extractIdentifier(plain?.ideaId),
      content: plain?.content ?? null,
      parentCommentId: extractIdentifier(plain?.parentCommentId),
      isAnonymous: Boolean(plain?.isAnonymous),
      createdAt: plain?.createdAt ?? null,
      updatedAt: plain?.updatedAt ?? null,
      author: this.serializeAuthor(plain?.authorId ?? null, viewerContext, Boolean(plain?.isAnonymous)),
    };
  }

  serializeLatestFeedAuthor(author, viewerContext, isAnonymous = false) {
        return this.serializeAuthor(author, viewerContext, isAnonymous);
  }

  serializeLatestComment(comment, viewerContext = null) {
    const plain = toPlainObject(comment);
    const idea = toPlainObject(plain?.ideaId ?? null);

    return {
      id: extractIdentifier(plain?.id),
      content: plain?.content ?? null,
      isAnonymous: Boolean(plain?.isAnonymous),
      createdAt: plain?.createdAt ?? null,
      updatedAt: plain?.updatedAt ?? null,
      idea: idea
        ? {
            id: extractIdentifier(idea.id),
            title: idea.title ?? null,
          }
        : null,
      author: this.serializeLatestFeedAuthor(
        plain?.authorId ?? null,
        viewerContext,
        Boolean(plain?.isAnonymous)
      ),
    };
  }

  async ensureIdeaExists(ideaId) {
    const idea = await this.ideaRepo.findById(ideaId);

    if (!idea) {
      throw AppError.notFound("Khong tim thay idea.", { id: ideaId }, "IDEA_NOT_FOUND");
    }

    return idea;
  }

  async ensureActiveStaff(actorId) {
    const staff = await this.staffRepo.findById(actorId);

    if (!staff) {
      throw AppError.notFound("Khong tim thay staff.", { id: actorId }, "STAFF_NOT_FOUND");
    }

    if (staff.status && staff.status !== "ACTIVE") {
      throw AppError.forbidden(
        "Tai khoan khong o trang thai hoat dong.",
        { staffId: actorId, status: staff.status },
        "STAFF_INACTIVE"
      );
    }

    return staff;
  }

  async createComment(ideaId, payload = {}, actor = null) {
    const normalizedIdeaId = normalizeIdeaId(ideaId);
    const actorId = normalizeActorId(actor);
    const [idea] = await Promise.all([this.ensureIdeaExists(normalizedIdeaId), this.ensureActiveStaff(actorId)]);
    const content = normalizeRequiredText(payload.content, "content", { maxLength: CONTENT_MAX_LENGTH });
    const isAnonymous = normalizeBoolean(payload.isAnonymous, "isAnonymous", false);
    const parentCommentId = payload.parentCommentId ? normalizeCommentId(payload.parentCommentId) : null;
    const academicYearId = extractIdentifier(idea.academicYearId);
    const commentWindow = await this.closureService.getCommentWindowForAcademicYearOrThrow(academicYearId);

    if (Date.now() > commentWindow.finalClosureDate.getTime()) {

      throw AppError.forbidden(
        "Da qua han binh luan cho idea nay.",
        { finalClosureDate: commentWindow.finalClosureDate },
        ERROR_CODES.COMMENTING_CLOSED
      );
    }

    if (parentCommentId) {
      const parentComment = await this.commentRepo.findById(parentCommentId);
      if (!parentComment || extractIdentifier(parentComment.ideaId) !== normalizedIdeaId) {
        throw AppError.notFound("Khong tim thay comment cha.", { parentCommentId }, "COMMENT_NOT_FOUND");
      }
    }

    const createdComment = await this.commentRepo.create({
      ideaId: normalizedIdeaId,
      parentCommentId,
      authorId: actorId,
      content,
      isAnonymous,
    });

    await createdComment.populate({ path: "authorId", select: "displayName role" });
    await this.notifyIdeaAuthorForNewComment({
      idea,
      commenterId: actorId,
      comment: createdComment,
    });

    return this.serializeComment(createdComment, actor);
  }

  async updateComment(ideaId, commentId, payload = {}, actor = null) {
    const normalizedIdeaId = normalizeIdeaId(ideaId);
    const normalizedCommentId = normalizeCommentId(commentId);
    const actorId = normalizeActorId(actor);
    const comment = await this.commentRepo.findById(normalizedCommentId);

    if (!comment || extractIdentifier(comment.ideaId) !== normalizedIdeaId) {
      throw AppError.notFound("Khong tim thay comment.", { id: commentId }, "COMMENT_NOT_FOUND");
    }

    const role = String(actor?.role || "").trim();
    const canManageAny = role === "ADMIN" || role === "QA_MANAGER";
    if (!canManageAny && extractIdentifier(comment.authorId) !== actorId) {
      throw AppError.forbidden("Ban khong co quyen sua comment nay.", { id: commentId }, "FORBIDDEN");
    }

    const content = normalizeRequiredText(payload.content, "content", { maxLength: CONTENT_MAX_LENGTH });
    const updatedComment = await this.commentRepo.updateById(normalizedCommentId, { content });
    return this.serializeComment(updatedComment, actor);
  }

  async deleteComment(ideaId, commentId, actor = null) {
    const normalizedIdeaId = normalizeIdeaId(ideaId);
    const normalizedCommentId = normalizeCommentId(commentId);
    const actorId = normalizeActorId(actor);
    const comment = await this.commentRepo.findById(normalizedCommentId);

    if (!comment || extractIdentifier(comment.ideaId) !== normalizedIdeaId) {
      throw AppError.notFound("Khong tim thay comment.", { id: commentId }, "COMMENT_NOT_FOUND");
    }

    const role = String(actor?.role || "").trim();
    const canManageAny = role === "ADMIN" || role === "QA_MANAGER";
    if (!canManageAny && extractIdentifier(comment.authorId) !== actorId) {
      throw AppError.forbidden("Ban khong co quyen xoa comment nay.", { id: commentId }, "FORBIDDEN");
    }

    await this.commentRepo.deleteById(normalizedCommentId);
  }

  async listComments(ideaId, query = {}, viewerContext = null) {
    const normalizedIdeaId = normalizeIdeaId(ideaId);
    normalizeActorId(viewerContext);
    await this.ensureIdeaExists(normalizedIdeaId);

    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const requestedLimit = parsePositiveInteger(query.limit, DEFAULT_LIMIT);
    const limit = Math.min(requestedLimit, MAX_LIMIT);

    const [items, total] = await Promise.all([
      this.commentRepo.listByIdeaId(normalizedIdeaId, {
        page,
        limit,
        sort: { createdAt: -1, _id: -1 },
      }),
      this.commentRepo.countByIdeaId(normalizedIdeaId),
    ]);

    return {
      items: items.map((item) => this.serializeComment(item, viewerContext)),
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    };
  }

  async getLatestComments(query = {}, viewerContext = null) {
    normalizeActorId(viewerContext);

    const requestedLimit = parsePositiveInteger(query.limit, DEFAULT_LATEST_LIMIT);
    const limit = Math.min(requestedLimit, MAX_LIMIT);

    const [items, total] = await Promise.all([
      this.commentRepo.findLatest({
        limit,
        sort: { createdAt: -1, _id: -1 },
      }),
      this.commentRepo.countAll(),
    ]);

    return {
      items: items.map((item) => this.serializeLatestComment(item, viewerContext)),
      page: DEFAULT_PAGE,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    };
  }

  async notifyIdeaAuthorForNewComment({ idea, commenterId, comment }) {
    if (!this.mailerService) {
      return;
    }

    const ideaAuthorId = extractIdentifier(idea?.authorId);
    if (!ideaAuthorId || ideaAuthorId === String(commenterId)) {
      return;
    }

    try {
      const author = await this.staffRepo.findById(ideaAuthorId);
      if (!author?.email) {
        return;
      }

      const ideaId = extractIdentifier(idea?.id ?? idea?._id);
      const subject = `[UniIdeas] New comment on your idea`;
      const text = [
        `Hello ${author.displayName || "Staff"},`,
        "",
        `A new comment was posted on your idea: ${idea?.title || "(No title)"}`,
        `Idea ID: ${ideaId}`,
        "",
        "Comment preview:",
        String(comment?.content || "").slice(0, 280),
      ].join("\n");

      await this.mailerService.sendMail({
        to: author.email,
        subject,
        text,
      });

      if (this.notificationService) {
        await this.notificationService.notifyUser({
          recipientId: author.id ?? author._id,
          type: "IDEA_COMMENTED",
          title: "New comment on your idea",
          message: `New comment on "${idea?.title || "(No title)"}"`,
          link: ideaId ? `/ideas/${ideaId}` : null,
          meta: { ideaId, commentId: extractIdentifier(comment?.id ?? comment?._id) },
        });
      }
    } catch (error) {
      console.error("Failed to send comment notification email:", error);
    }
  }
}