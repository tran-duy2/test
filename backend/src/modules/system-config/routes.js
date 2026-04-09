import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.guard.js";

function createSystemConfigRouter({ systemConfigController }) {
  const router = express.Router();

  router.use(authenticateAccessToken);
  router.get("/", requireRole("ADMIN"), systemConfigController.get);
  router.patch("/", requireRole("ADMIN"), systemConfigController.update);

  return router;
}

export { createSystemConfigRouter };
