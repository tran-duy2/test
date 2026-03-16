import jwt from "jsonwebtoken";

function authenticateAccessToken(req, res, next) {
  const authorizationHeader = req.get("authorization") || "";
  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      error: {
        code: "AUTH_UNAUTHORIZED",
        message: "Token truy cap khong hop le hoac bi thieu.",
      },
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      departmentId: payload.departmentId ?? null,
    };

    return next();
  } catch {
    return res.status(401).json({
      error: {
        code: "AUTH_UNAUTHORIZED",
        message: "Token truy cap khong hop le hoac da het han.",
      },
    });
  }
}

export { authenticateAccessToken };