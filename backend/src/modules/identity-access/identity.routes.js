import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { authRateLimiter } from "../../middleware/security.middleware.js";

function createIdentityRouter({ identityController }) {
  const router = express.Router();

  router.post("/register", authRateLimiter, identityController.register);
  router.post("/login", authRateLimiter, identityController.login);
  router.post("/forgot-password", authRateLimiter, identityController.forgotPassword);
  router.post("/reset-password", authRateLimiter, identityController.resetPassword);
  router.post("/logout", authenticateAccessToken, identityController.logout);
  router.get("/me", authenticateAccessToken, identityController.getMe);
  router.patch("/me", authenticateAccessToken, identityController.updateMe);

  return router;
}

export { createIdentityRouter };