import express from "express";
import { authenticateAccessToken } from "./middleware/auth.middleware.js";
import { requireAnyRole, requireRole } from "./middleware/role.guard.js";

function createApiCompatRouter({
  identityController,
  staffController,
  departmentController,
  categoryController,
  ideaController,
}) {
  const router = express.Router();

  // /users
  router.get("/users/me", authenticateAccessToken, identityController.getMe);
  router.patch("/users/me", authenticateAccessToken, identityController.updateMe);
  router.get("/users", authenticateAccessToken, requireRole("ADMIN"), staffController.list);
  router.post("/users", authenticateAccessToken, requireRole("ADMIN"), staffController.create);
  router.patch("/users/:id", authenticateAccessToken, requireRole("ADMIN"), staffController.update);

  // /categories
  router.get("/categories", authenticateAccessToken, categoryController.list);
  router.post("/categories", authenticateAccessToken, requireRole("QA_MANAGER"), categoryController.create);
  router.patch("/categories/:id", authenticateAccessToken, requireRole("QA_MANAGER"), categoryController.update);
  router.delete("/categories/:id", authenticateAccessToken, requireRole("QA_MANAGER"), categoryController.remove);

  // /departments
  router.get(
    "/departments",
    authenticateAccessToken,
    requireAnyRole(["ADMIN", "QA_MANAGER"]),
    departmentController.list
  );
  router.get(
    "/departments/:id",
    authenticateAccessToken,
    requireAnyRole(["ADMIN", "QA_MANAGER"]),
    departmentController.getById
  );
  router.post("/departments", authenticateAccessToken, requireRole("ADMIN"), departmentController.create);
  router.patch("/departments/:id", authenticateAccessToken, requireRole("ADMIN"), departmentController.update);
  router.delete("/departments/:id", authenticateAccessToken, requireRole("ADMIN"), departmentController.remove);

  // /comments
  router.get(
    "/comments/latest",
    authenticateAccessToken,
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.getLatestComments
  );

  // /votes
  router.post(
    "/votes/ideas/:id",
    authenticateAccessToken,
    requireAnyRole(["ADMIN", "STAFF", "QA_COORDINATOR", "QA_MANAGER"]),
    ideaController.setVote
  );

  return router;
}

export { createApiCompatRouter };
