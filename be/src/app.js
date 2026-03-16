import express from "express";
import { errorMiddleware } from "./middleware/error.middleware.js";
function createApp({ configure } = {}) {
  const app = express();

  app.use(express.json());

   if (typeof configure === "function") {
    configure(app);
  }

  app.use(errorMiddleware);

  return app;
}

export { createApp };