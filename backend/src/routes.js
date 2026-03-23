import { createIdentityRouter } from "./modules/identity-access/identity.routes.js";
import { createGovernanceRouter } from "./modules/governance/routes.js";
import { createOrganizationalDirectoryRouter } from "./modules/organizational-directory/routes.js";
import { createTaxonomyRouter } from "./modules/taxonomy/routes.js";
import { createIdeasRouter } from "./modules/ideas/routes.js";
import { createTermsConsentRouter } from "./modules/terms-consent/routes.js";

function registerRoutes(
  app,
  {
    identityController,
    academicYearController,
    departmentController,
    staffController,
    categoryController,
    ideaController,
    termsConsentController,
    termsConsentService,
  }
) {
  const identityRouter = createIdentityRouter({ identityController });
  const taxonomyRouter = createTaxonomyRouter({ categoryController });

  // Prefer /api-prefixed routes while keeping legacy paths for compatibility.
  app.use("/api/auth", identityRouter);
  app.use("/api/governance", createGovernanceRouter({ academicYearController }));
  app.use(
    "/api/admin/org",
    createOrganizationalDirectoryRouter({ departmentController, staffController })
  );
  app.use("/api/taxonomy", taxonomyRouter);
  app.use("/api/terms-consent", createTermsConsentRouter({ termsConsentController }));
  app.use("/api", createIdeasRouter({ ideaController, termsConsentService }));
}

export { registerRoutes };