import rateLimit from "express-rate-limit";
import { AppError } from "../shared/errors/app-error.js";

const SENSITIVE_KEYS = new Set(["password", "newPassword", "currentPassword", "token"]);

function isLocalRequest(req) {
  const ip = String(req.ip || req.socket?.remoteAddress || "").toLowerCase();
  const hostname = String(req.hostname || req.headers?.host || "").toLowerCase();
  const isLoopbackIp = ip === "::1" || ip === "127.0.0.1" || ip === "::ffff:127.0.0.1";
  const isLocalHost =
    hostname.startsWith("localhost") ||
    hostname.startsWith("127.0.0.1") ||
    hostname.startsWith("[::1]");
  return isLoopbackIp || isLocalHost;
}

function getRetryAfterMs(req, windowMs) {
  const resetTime = req?.rateLimit?.resetTime;
  if (!resetTime) {
    return windowMs;
  }
  const diff = new Date(resetTime).getTime() - Date.now();
  return diff > 0 ? diff : 0;
}

function stripHtml(input) {
  return String(input)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .replace(/\u0000/g, "")
    .trim();
}

function sanitizeValue(value, keyName = "") {
  if (typeof value === "string") {
    if (SENSITIVE_KEYS.has(keyName)) {
      return value;
    }
    return stripHtml(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, keyName));
  }

  if (value && typeof value === "object") {
    const next = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      // Prevent NoSQL operator / path injection in request payloads.
      if (key.startsWith("$") || key.includes(".")) {
        continue;
      }
      next[key] = sanitizeValue(nestedValue, key);
    }
    return next;
  }

  return value;
}

function sanitizeRequestInput(req, _res, next) {
  try {
    if (req.body && typeof req.body === "object") {
      req.body = sanitizeValue(req.body);
    }
    if (req.query && typeof req.query === "object") {
      const nextQuery = sanitizeValue(req.query);
      Object.keys(req.query).forEach((key) => delete req.query[key]);
      Object.assign(req.query, nextQuery);
    }
    if (req.params && typeof req.params === "object") {
      const nextParams = sanitizeValue(req.params);
      Object.keys(req.params).forEach((key) => delete req.params[key]);
      Object.assign(req.params, nextParams);
    }
    return next();
  } catch (error) {
    return next(AppError.badRequest("Request payload khong hop le.", null, "VALIDATION_ERROR"));
  }
}

const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isLocalRequest(req),
  handler: (req, _res, next, options) => {
    next(
      new AppError(
        "Qua nhieu request. Vui long thu lai sau.",
        429,
        "RATE_LIMIT_EXCEEDED",
        { retryAfterMs: getRetryAfterMs(req, options.windowMs) }
      )
    );
  },
});

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isLocalRequest(req),
  handler: (req, _res, next, options) => {
    next(
      new AppError(
        "Qua nhieu lan dang nhap/doi mat khau. Vui long thu lai sau.",
        429,
        "AUTH_RATE_LIMIT_EXCEEDED",
        { retryAfterMs: getRetryAfterMs(req, options.windowMs) }
      )
    );
  },
});

export { sanitizeRequestInput, apiRateLimiter, authRateLimiter };
