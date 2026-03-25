import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireAnyRole } from "../../middleware/role.guard.js";
import { ideaAttachmentUploadMiddleware } from "../../middleware/upload.middleware.js";
import { createTermsConsentGuard } from "../../middleware/terms-consent.guard.js";

function createIdeasRouter({ ideaController, termsConsentService }) {
  const router = express.Router();
  const requireTermsConsent = createTermsConsentGuard({ termsConsentService, requiredVersion: "v1" });

  router.use(authenticateAccessToken);

  router.get("/ideas", ideaController.listGlobalIdeas);
  router.get(
    "/ideas/latest",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.getLatestIdeas
  );
  router.get("/ideas/most-viewed", ideaController.getMostViewed);
  router.get("/ideas/most-popular", ideaController.getMostPopular);
  router.get("/ideas/comments/latest", ideaController.getLatestComments);
  router.get("/ideas/:id/comments", ideaController.listComments);
  router.get("/ideas/:id", ideaController.getIdeaDetail);

  router.post(
    "/ideas",
    requireAnyRole(["STAFF", "QA_COORDINATOR"]),
    requireTermsConsent,
    ideaAttachmentUploadMiddleware,
    ideaController.submit
  );
  router.post(
    "/ideas/:id/votes",
    requireAnyRole(["STAFF", "QA_COORDINATOR"]),
    ideaController.setVote
  );
  router.post(
    "/ideas/:id/comments",
    requireAnyRole(["STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.createComment
  );

  return router;
}

export { createIdeasRouter };
