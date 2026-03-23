import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";

function createTermsConsentRouter({ termsConsentController }) {
  const router = express.Router();

  router.use(authenticateAccessToken);

  router.get("/status", termsConsentController.status);
  router.post("/accept", termsConsentController.accept);

  return router;
}

export { createTermsConsentRouter };