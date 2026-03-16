import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.guard.js";

function createGovernanceRouter({ academicYearController }) {
  const router = express.Router();

  router.use(authenticateAccessToken);

  router.get("/academic-years/active", academicYearController.getActive);

  router.post("/academic-years", requireRole("ADMIN"), academicYearController.create);
  router.get("/academic-years", requireRole("ADMIN"), academicYearController.list);
  router.post("/academic-years/:id/activate", requireRole("ADMIN"), academicYearController.activate);
  router.get("/academic-years/:id", requireRole("ADMIN"), academicYearController.getById);
  router.patch("/academic-years/:id", requireRole("ADMIN"), academicYearController.update);

  return router;
}

export { createGovernanceRouter };