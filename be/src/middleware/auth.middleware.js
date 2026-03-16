import jwt from "jsonwebtoken";
import { AppError } from "../shared/errors/app-error.js";

function authenticateAccessToken(req, _res, next) {
  const authorizationHeader = req.get("authorization") || "";
  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(
      AppError.unauthorized("Token truy cap khong hop le hoac bi thieu.", null, "AUTH_UNAUTHORIZED")
    );
  }

  if (!process.env.JWT_SECRET) {
    return next(new AppError("JWT secret chua duoc cau hinh.", 500, "AUTH_CONFIGURATION_ERROR"));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: payload.sub,
      userId: payload.sub,
      email: payload.email ?? null,
      role: payload.role ?? null,
      departmentId: payload.departmentId ?? null,
    };

    return next();
  } catch {
    return next(
      AppError.unauthorized("Token truy cap khong hop le hoac da het han.", null, "AUTH_UNAUTHORIZED")
    );
  }
}

export { authenticateAccessToken };