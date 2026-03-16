import { AppError } from "../shared/errors/app-error.js";

function toErrorPayload(error) {
  return {
    error: {
      code: error.code,
      message: error.message,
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
    const conflictError = AppError.conflict("Du lieu da ton tai.", {
      fields: duplicateFields,
    }, "DUPLICATE_KEY");

    return res.status(conflictError.status).json(toErrorPayload(conflictError));
  }

  if (err?.name === "ValidationError") {
    const validationError = AppError.badRequest("Du lieu khong hop le.", {
      fields: Object.keys(err.errors || {}),
    }, "VALIDATION_ERROR");

    return res.status(validationError.status).json(toErrorPayload(validationError));
  }

  if (err?.name === "CastError") {
    const castError = AppError.badRequest("Dinh dang du lieu khong hop le.", {
      field: err.path,
      value: err.value,
    }, "INVALID_IDENTIFIER");

    return res.status(castError.status).json(toErrorPayload(castError));
  }

  console.error("Unhandled application error", err);

  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Loi he thong.",
      details: null,
    },
  });
}

export { errorMiddleware };