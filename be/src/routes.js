import { createIdentityRouter } from "./modules/identity-access/identity.routes.js";
import { createGovernanceRouter } from "./modules/governance/routes.js";
import { createTaxonomyRouter } from "./modules/taxonomy/routes.js";

function registerRoutes(app, { identityController, academicYearController, categoryController }) {
  app.use("/auth", createIdentityRouter({ identityController }));
  app.use("/api/governance", createGovernanceRouter({ academicYearController }));
  app.use("/taxonomy", createTaxonomyRouter({ categoryController }));
}

export { registerRoutes };