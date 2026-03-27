import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.guard.js";

function createExportRouter({ exportController }) {
  const router = express.Router();
  router.use(authenticateAccessToken);

  router.get(
    "/academic-years/:academicYearId/ideas.csv",
    requireRole("QA_MANAGER"),
    exportController.exportAcademicYearIdeasCsv
  );
  router.get(
    "/academic-years/:academicYearId/comments.csv",
    requireRole("QA_MANAGER"),
    exportController.exportAcademicYearCommentsCsv
  );
  router.get(
    "/academic-years/:academicYearId/users.csv",
    requireRole("QA_MANAGER"),
    exportController.exportAcademicYearUsersCsv
  );
  router.get(
    "/academic-years/:academicYearId/documents.zip",
    requireRole("QA_MANAGER"),
    exportController.exportAcademicYearDocumentsZip
  );

  return router;
}

export { createExportRouter };

