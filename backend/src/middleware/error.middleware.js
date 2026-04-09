import { AppError } from "../shared/errors/app-error.js";

function normalizeErrorMessage(message) {
  if (typeof message !== "string" || !message.trim()) {
    return message;
  }

  let normalized = message;
  const directMap = [
    [/^Ban chua dang nhap\.$/i, "You are not authenticated."],
    [/^Ban chua duoc xac thuc\.$/i, "Authentication required."],
    [/^Ban khong co quyen truy cap\.$/i, "You do not have permission to access this resource."],
    [/^Ban khong du quyen thuc hien thao tac nay\.$/i, "You do not have permission to perform this action."],
    [/^Khong tim thay tai nguyen\.$/i, "Resource not found."],
    [/^Khong co truong nao de cap nhat\.$/i, "No fields to update."],
    [/^Du lieu da ton tai\.$/i, "Data already exists."],
    [/^Du lieu khong hop le\.$/i, "Invalid data."],
    [/^Dinh dang du lieu khong hop le\.$/i, "Invalid data format."],
    [/^Loi he thong\.$/i, "Internal server error."],
    [/^Dang xuat thanh cong\.$/i, "Logout successful."],
    [/^Tai khoan khong o trang thai hoat dong\.$/i, "Account is not active."],
    [/^Token truy cap khong hop le hoac bi thieu\.$/i, "Access token is missing or invalid."],
    [/^Token truy cap khong hop le hoac da het han\.$/i, "Access token is invalid or expired."],
    [/^JWT secret chua duoc cau hinh\.$/i, "JWT secret is not configured."],
  ];

  for (const [pattern, replacement] of directMap) {
    if (pattern.test(normalized)) {
      return replacement;
    }
  }

  normalized = normalized
    .replace(/^Khong tim thay\s+/i, "Could not find ")
    .replace(/^Chua cau hinh\s+/i, "Not configured: ")
    .replace(/^Qua nhieu lan dang nhap\/doi mat khau\.\s*Vui long thu lai sau\.$/i, "Too many login/password reset attempts. Please try again later.")
    .replace(/Academic year nay dang INACTIVE, khong cho phep thuc hien thao tac\./i, "This academic year is INACTIVE. The requested action is not allowed.")
    .replace(/Academic year cua idea nay dang INACTIVE, khong the vote\./i, "This idea belongs to an INACTIVE academic year, so voting is not allowed.")
    .replace(/Academic year cua idea nay dang INACTIVE, khong the sua idea\./i, "This idea belongs to an INACTIVE academic year, so editing is not allowed.")
    .replace(/Academic year cua idea nay dang INACTIVE, khong the xoa idea\./i, "This idea belongs to an INACTIVE academic year, so deleting is not allowed.")
    .replace(/Academic year cua idea nay dang INACTIVE, khong cho phep tuong tac comment\./i, "This idea belongs to an INACTIVE academic year, so comment interactions are not allowed.")
    .replace(/Academic year cua idea nay dang INACTIVE, khong the report\./i, "This idea belongs to an INACTIVE academic year, so reporting is not allowed.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+la bat buoc\./gi, "Field $1 is required.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+khong duoc de trong\./gi, "Field $1 cannot be empty.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+khong hop le\./gi, "Field $1 is invalid.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+phai la boolean\./gi, "Field $1 must be a boolean.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+phai la so nguyen\./gi, "Field $1 must be an integer.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+phai >=\s*([0-9]+)\./gi, "Field $1 must be >= $2.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+phai <=\s*([0-9]+)\./gi, "Field $1 must be <= $2.")
    .replace(/Truong\s+([A-Za-z0-9_]+)\s+khong duoc vuot qua\s*([0-9]+)\s*ky tu\./gi, "Field $1 must not exceed $2 characters.")
    .replace(/fromDate khong duoc lon hon toDate\./gi, "fromDate cannot be greater than toDate.")
    .replace(/khong duoc phep/gi, "is not allowed")
    .replace(/khong the/gi, "cannot")
    .replace(/khong hop le/gi, "is invalid");

  return normalized;
}

function toErrorPayload(error) {
  return {
    error: {
      code: error.code,
      message: normalizeErrorMessage(error.message),
      details: error.details ?? null,
    },
  };
}

function errorMiddleware(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json(toErrorPayload(err));
  }

  if (err?.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || {});
    const conflictError = AppError.conflict("Data already exists.", {
      fields: duplicateFields,
    }, "DUPLICATE_KEY");

    return res.status(conflictError.status).json(toErrorPayload(conflictError));
  }

  if (err?.name === "ValidationError") {
    const validationError = AppError.badRequest("Invalid data.", {
      fields: Object.keys(err.errors || {}),
    }, "VALIDATION_ERROR");

    return res.status(validationError.status).json(toErrorPayload(validationError));
  }
  if (err?.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
        const fileSizeError = AppError.badRequest(
        "Attachment file size exceeds the allowed limit.",
        { field: err.field ?? "files" },
        "FILE_TOO_LARGE"
      );

      return res.status(fileSizeError.status).json(toErrorPayload(fileSizeError));
    }

    if (["LIMIT_FILE_COUNT", "LIMIT_UNEXPECTED_FILE"].includes(err.code)) {
        const tooManyFilesError = AppError.badRequest(
        "Number of attachment files exceeds the allowed limit.",
        { field: err.field ?? "files" },
        "TOO_MANY_FILES"
      );

      return res.status(tooManyFilesError.status).json(toErrorPayload(tooManyFilesError));
    }
  }
  

  if (err?.name === "CastError") {
    const castError = AppError.badRequest("Invalid data format.", {
      field: err.path,
      value: err.value,
    }, "INVALID_IDENTIFIER");

    return res.status(castError.status).json(toErrorPayload(castError));
  }

  console.error("Unhandled application error", err);

  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Internal server error.",
      details: null,
    },
  });
}

export { errorMiddleware };
