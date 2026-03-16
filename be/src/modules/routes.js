import { createIdentityRouter } from "./modules/identity-access/identity.routes.js";
import { createGovernanceRouter } from "./modules/governance/routes.js";

function registerRoutes(app, { identityController, academicYearController }) {
  app.use("/auth", createIdentityRouter({ identityController }));
  app.use("/api/governance", createGovernanceRouter({ academicYearController }));
}

export { registerRoutes };