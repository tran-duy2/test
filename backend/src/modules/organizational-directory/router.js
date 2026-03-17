import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.guard.js";


function createOrganizationalDirectoryRouter({ departmentController, staffController }) {
  const router = express.Router();

  router.use(authenticateAccessToken);
  router.use(requireRole("ADMIN"));

  router.get("/departments", departmentController.list);
  router.post("/departments", departmentController.create);
  router.patch("/departments/:id", departmentController.update);

  router.get("/staff", staffController.list);
  router.get("/staff/:id", staffController.getById);
  router.post("/staff", staffController.create);
  router.patch("/staff/:id", staffController.update);
  router.patch("/staff/:id/status", staffController.setStatus);

  return router;
}

export { createOrganizationalDirectoryRouter };