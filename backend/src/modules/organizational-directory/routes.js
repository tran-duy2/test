import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.guard.js";
import { requireAnyRole } from "../../middleware/role.guard.js";


function createOrganizationalDirectoryRouter({ departmentController, staffController }) {
  const router = express.Router();

  router.use(authenticateAccessToken);

  router.get("/departments/stats/ideas", requireAnyRole(["ADMIN", "QA_MANAGER"]), departmentController.getIdeaStats);
  router.get(
    "/departments/stats/categories",
    requireAnyRole(["ADMIN", "QA_MANAGER"]),
    departmentController.getCategoryIdeaStats
  );
  router.get(
    "/departments/stats/top-ideas",
    requireAnyRole(["ADMIN", "QA_MANAGER"]),
    departmentController.getTopIdeas
  );
  router.get(
    "/departments/stats/activity",
    requireAnyRole(["ADMIN", "QA_MANAGER"]),
    departmentController.getActivityChart
  );
  router.get(
    "/departments/stats/user-contributions",
    requireAnyRole(["ADMIN", "QA_MANAGER"]),
    departmentController.getUserContributions
  );
  router.get("/departments/:id", requireAnyRole(["ADMIN", "QA_MANAGER"]), departmentController.getById);
  router.get("/departments", requireAnyRole(["ADMIN", "QA_MANAGER"]), departmentController.list);
  router.post("/departments", requireRole("ADMIN"), departmentController.create);
  router.patch("/departments/:id", requireRole("ADMIN"), departmentController.update);
  router.patch("/departments/:id/activate", requireRole("ADMIN"), departmentController.activate);
  router.patch("/departments/:id/deactivate", requireRole("ADMIN"), departmentController.deactivate);
  router.post("/departments/:id/coordinator", requireRole("ADMIN"), departmentController.assignCoordinator);
  router.delete("/departments/:id", requireRole("ADMIN"), departmentController.remove);

  router.get("/staff", requireRole("ADMIN"), staffController.list);
  router.post("/staff/import", requireRole("ADMIN"), staffController.importBulk);
  router.get("/staff/:id", requireRole("ADMIN"), staffController.getById);
  router.post("/staff", requireRole("ADMIN"), staffController.create);
  router.patch("/staff/:id", requireRole("ADMIN"), staffController.update);
  router.patch("/staff/:id/status", requireRole("ADMIN"), staffController.setStatus);

  return router;
}

export { createOrganizationalDirectoryRouter };
