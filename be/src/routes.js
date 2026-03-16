import { createIdentityRouter } from "./modules/identity-access/identity.routes.js";

function registerRoutes(app, { identityController }) {
  app.use("/auth", createIdentityRouter({ identityController }));
}
export { registerRoutes };