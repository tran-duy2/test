import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireAnyRole } from "../../middleware/role.guard.js";
import { ideaAttachmentUploadMiddleware } from "../../middleware/upload.middleware.js";

function createIdeasRouter({ ideaController }) {
  const router = express.Router();

  router.use(authenticateAccessToken);

  router.post(
    "/ideas",
    requireAnyRole(["STAFF", "QA_COORDINATOR"]),
    ideaAttachmentUploadMiddleware,
    ideaController.submit
  );

  return router;
}

export { createIdeasRouter };