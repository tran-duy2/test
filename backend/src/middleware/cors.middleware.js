const DEFAULT_ALLOWED_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
const DEFAULT_ALLOWED_HEADERS = ["Authorization", "Content-Type"];

function parseAllowedOrigins(rawValue) {
  return String(rawValue || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function matchesOrigin(allowedOrigin, requestOrigin) {
  if (allowedOrigin === "*") {
    return true;
  }

  return allowedOrigin === requestOrigin;
}

function resolveAllowedOrigin(requestOrigin) {
  const allowedOrigins = parseAllowedOrigins(process.env.CORS_ORIGIN);

  if (!requestOrigin) {
    return null;
  }

  if (allowedOrigins.length === 0) {
    return requestOrigin;
  }

  const matchedOrigin = allowedOrigins.find((allowedOrigin) => matchesOrigin(allowedOrigin, requestOrigin));
  return matchedOrigin ? requestOrigin : null;
}

function corsMiddleware(request, response, next) {
  const requestOrigin = request.get("origin");
  const allowedOrigin = resolveAllowedOrigin(requestOrigin);

  if (allowedOrigin) {
    response.header("Access-Control-Allow-Origin", allowedOrigin);
    response.header("Vary", "Origin");
    response.header("Access-Control-Allow-Methods", DEFAULT_ALLOWED_METHODS.join(","));
    response.header("Access-Control-Allow-Headers", DEFAULT_ALLOWED_HEADERS.join(","));
  }

  if (request.method === "OPTIONS") {
    return response.status(204).end();
  }

  return next();
}

export { corsMiddleware };
