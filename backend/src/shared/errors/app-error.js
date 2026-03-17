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

  static unauthorized(message = "Ban chua duoc xac thuc.", details = null, code = "AUTH_UNAUTHORIZED") {
    return new AppError(message, 401, code, details);
  }

  static forbidden(message = "Ban khong co quyen truy cap.", details = null, code = "AUTH_FORBIDDEN") {
    return new AppError(message, 403, code, details);
  }

  static notFound(message = "Khong tim thay tai nguyen.", details = null, code = "NOT_FOUND") {
    return new AppError(message, 404, code, details);
  }

  static conflict(message = "Du lieu bi xung dot.", details = null, code = "CONFLICT") {
    return new AppError(message, 409, code, details);
  }
}

export { AppError };