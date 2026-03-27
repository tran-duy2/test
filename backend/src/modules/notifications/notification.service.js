import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { notificationRepo as defaultNotificationRepo } from "./notification.repo.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function parsePositiveInteger(value, fallback) {
  const numericValue = Number(value);
  if (!Number.isInteger(numericValue) || numericValue <= 0) {
    return fallback;
  }
  return numericValue;
}

function parseOptionalBoolean(value) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  if (typeof value === "boolean") {
    return value;
  }
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  throw AppError.badRequest("Truong isRead phai la boolean.", { field: "isRead" }, "VALIDATION_ERROR");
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

function toPlainObject(document) {
  if (!document) return null;
  return typeof document.toJSON === "function" ? document.toJSON() : { ...document };
}

export class NotificationService {
  constructor({ notificationRepo = defaultNotificationRepo } = {}) {
    this.notificationRepo = notificationRepo;
  }

  serialize(notification) {
    const plain = toPlainObject(notification);
    return {
      id: String(plain.id ?? plain._id),
      type: plain.type,
      title: plain.title,
      message: plain.message,
      link: plain.link ?? null,
      isRead: Boolean(plain.isRead),
      readAt: plain.readAt ?? null,
      meta: plain.meta ?? null,
      createdAt: plain.createdAt ?? null,
    };
  }

  async notifyUser({ recipientId, type, title, message, link = null, meta = null }) {
    if (!recipientId || !mongoose.isValidObjectId(recipientId)) {
      return null;
    }
    const created = await this.notificationRepo.create({
      recipientId,
      type: String(type || "SYSTEM_EVENT").trim(),
      title: String(title || "Notification").trim(),
      message: String(message || "").trim(),
      link: link ? String(link) : null,
      meta,
    });
    return this.serialize(created);
  }

  async listMyNotifications(query = {}, actor = null) {
    const actorId = normalizeActorId(actor);
    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const limit = Math.min(parsePositiveInteger(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
    const type = query.type ? String(query.type).trim() : undefined;
    const isRead = parseOptionalBoolean(query.isRead);
    const result = await this.notificationRepo.listByRecipient(actorId, { page, limit, type, isRead });
    return {
      ...result,
      items: result.items.map((item) => this.serialize(item)),
    };
  }

  async getUnreadCount(actor = null) {
    const actorId = normalizeActorId(actor);
    const unreadCount = await this.notificationRepo.countUnreadByRecipient(actorId);
    return { unreadCount: Number(unreadCount ?? 0) };
  }

  async markRead(notificationId, actor = null) {
    const actorId = normalizeActorId(actor);
    if (!mongoose.isValidObjectId(notificationId)) {
      throw AppError.badRequest("Notification id khong hop le.", { id: notificationId }, "INVALID_IDENTIFIER");
    }

    const existing = await this.notificationRepo.findById(notificationId);
    if (!existing || String(existing.recipientId) !== actorId) {
      throw AppError.notFound("Khong tim thay notification.", { id: notificationId }, "NOTIFICATION_NOT_FOUND");
    }

    const updated = await this.notificationRepo.markRead(notificationId);
    return this.serialize(updated);
  }

  async markAllRead(actor = null) {
    const actorId = normalizeActorId(actor);
    await this.notificationRepo.markAllReadByRecipient(actorId);
    return { marked: true };
  }

  async sendSystemEvent(payload = {}) {
    const recipientId = String(payload.recipientId || "").trim();
    if (!mongoose.isValidObjectId(recipientId)) {
      throw AppError.badRequest("recipientId khong hop le.", { recipientId }, "INVALID_IDENTIFIER");
    }
    const title = String(payload.title || "").trim();
    const message = String(payload.message || "").trim();
    if (!title || !message) {
      throw AppError.badRequest("title va message la bat buoc.", null, "VALIDATION_ERROR");
    }

    return this.notifyUser({
      recipientId,
      type: "SYSTEM_EVENT",
      title,
      message,
      link: payload.link || null,
      meta: payload.meta || null,
    });
  }
}
