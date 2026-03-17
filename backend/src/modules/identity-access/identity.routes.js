import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";

function createIdentityRouter({ identityController }) {
  const router = express.Router();

  router.post("/login", identityController.login);
  router.post("/logout", authenticateAccessToken, identityController.logout);

  return router;
}

export { createIdentityRouter };