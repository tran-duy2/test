import express from "express";
import { authenticateAccessToken } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.guard.js";

function createTaxonomyRouter({ categoryController }) {
    const router = express.Router();

    router.use(authenticateAccessToken);

    router.post("/categories", requireRole("QA_MANAGER"), categoryController.create);
    router.get("/categories", categoryController.list);

    return router;
}

export { createTaxonomyRouter };