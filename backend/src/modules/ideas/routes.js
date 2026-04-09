import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireAnyRole } from "../../middleware/role.guard.js";
import { ideaAttachmentUploadMiddleware } from "../../middleware/upload.middleware.js";
import { createTermsConsentGuard } from "../../middleware/terms-consent.guard.js";

function createIdeasRouter({ ideaController, termsConsentService, reportController }) {
  const router = express.Router();
  const requireTermsConsent = createTermsConsentGuard({ termsConsentService, requiredVersion: "v1" });

  router.use(authenticateAccessToken);

  router.get("/ideas", ideaController.listGlobalIdeas);
  router.get("/ideas/mine", requireAnyRole(["STAFF"]), ideaController.listMyIdeas);
  router.get(
    "/ideas/latest",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.getLatestIdeas
  );
  router.get("/ideas/most-viewed", ideaController.getMostViewed);
  router.get("/ideas/most-popular", ideaController.getMostPopular);
  router.get("/ideas/filters", ideaController.getFeedFilters);
  router.get("/ideas/comments/latest", ideaController.getLatestComments);
  router.get("/ideas/:id/comments", ideaController.listComments);
  router.get("/ideas/:id/attachments/:attachmentId/download", ideaController.downloadAttachment);
  router.get("/ideas/:id", ideaController.getIdeaDetail);

  router.post(
    "/ideas",
    requireAnyRole(["STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    requireTermsConsent,
    ideaAttachmentUploadMiddleware,
    ideaController.submit
  );
  router.post(
    "/ideas/:id/votes",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.setVote
  );
  router.post(
    "/ideas/:id/comments",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.createComment
  );
  router.post(
    "/ideas/:id/report",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    reportController.createIdeaReport
  );
  router.post(
    "/ideas/:id/comments/:commentId/report",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    reportController.createCommentReport
  );
  router.patch(
    "/ideas/:id/comments/:commentId",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.updateComment
  );
  router.delete(
    "/ideas/:id/comments/:commentId",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.removeComment
  );
  router.put(
    "/ideas/:id",
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.update
  );
  router.delete("/ideas/:id", requireAnyRole(["ADMIN", "QA_MANAGER"]), ideaController.remove);
  router.get("/moderation/reports", requireAnyRole(["ADMIN", "QA_MANAGER"]), reportController.listReports);
  router.patch(
    "/moderation/reports/:reportId/resolve",
    requireAnyRole(["ADMIN", "QA_MANAGER"]),
    reportController.resolveReport
  );

  return router;
}

export { createIdeasRouter };
