import express from "express";

function createApp({ controllers } = {}) {
  const app = express();

  app.use(express.json());

  // Nếu bạn có middleware/logging… đặt ở đây

  return app;
}

export { createApp };