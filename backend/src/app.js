import express from "express";
import { errorMiddleware } from "./middleware/error.middleware.js";

function createApp({ configure } = {}) {
  const app = express();

  app.use(express.json());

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