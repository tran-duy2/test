import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.guard.js";

function createNotificationRouter({ notificationController }) {
  const router = express.Router();
  router.use(authenticateAccessToken);
  router.get("/", notificationController.listMine);
  router.get("/unread-count", notificationController.getUnreadCount);
  router.post("/system-event", requireRole("ADMIN"), notificationController.sendSystemEvent);
  router.patch("/:id/read", notificationController.markRead);
  router.patch("/read-all", notificationController.markAllRead);
  return router;
}

export { createNotificationRouter };
