class AppError extends Error {
  constructor(message, status = 500, code = "INTERNAL_ERROR", details = null) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
    Error.captureStackTrace?.(this, AppError);
  }

  static badRequest(message, details = null, code = "BAD_REQUEST") {
    return new AppError(message, 400, code, details);
  }

  static unauthorized(message = "Authentication required.", details = null, code = "AUTH_UNAUTHORIZED") {
    return new AppError(message, 401, code, details);
  }

  static forbidden(message = "You do not have permission to access this resource.", details = null, code = "AUTH_FORBIDDEN") {
    return new AppError(message, 403, code, details);
  }

  static notFound(message = "Resource not found.", details = null, code = "NOT_FOUND") {
    return new AppError(message, 404, code, details);
  }

  static conflict(message = "Data conflict.", details = null, code = "CONFLICT") {
    return new AppError(message, 409, code, details);
  }
}

export { AppError };
