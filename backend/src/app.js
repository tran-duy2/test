import express from "express";
import { corsMiddleware } from "./middleware/cors.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { apiRateLimiter, sanitizeRequestInput } from "./middleware/security.middleware.js";

function createApp({ configure } = {}) {
  const app = express();

  app.use(corsMiddleware);
  app.use(express.json({ limit: "1mb" }));
  app.use(apiRateLimiter);
  app.use(sanitizeRequestInput);

  app.get("/health", (_request, response) => {
    response.status(200).json({
      status: "ok",
    });
  });

   if (typeof configure === "function") {
    configure(app);
  }

  app.use(errorMiddleware);

  return app;
}

export { createApp };
