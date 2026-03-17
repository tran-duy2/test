import { AppError } from "../shared/errors/app-error.js";

function requireAnyRole(roles = []) {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  return (req, _res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized("Ban chua dang nhap.", null, "AUTH_UNAUTHORIZED"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(AppError.forbidden("Ban khong du quyen thuc hien thao tac nay.", null, "AUTH_FORBIDDEN"));
    }

    return next();
  };
}

function requireRole(role) {
  return requireAnyRole([role]);
}

export { requireAnyRole, requireRole };