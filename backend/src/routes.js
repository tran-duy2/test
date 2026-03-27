import { createIdentityRouter } from "./modules/identity-access/identity.routes.js";
import { createGovernanceRouter } from "./modules/governance/routes.js";
import { createOrganizationalDirectoryRouter } from "./modules/organizational-directory/routes.js";
import { createTaxonomyRouter } from "./modules/taxonomy/routes.js";
import { createIdeasRouter } from "./modules/ideas/routes.js";
import { createTermsConsentRouter } from "./modules/terms-consent/routes.js";
import { createExportRouter } from "./modules/export/routes.js";
import { createNotificationRouter } from "./modules/notifications/routes.js";
import { createSystemConfigRouter } from "./modules/system-config/routes.js";
import { createApiCompatRouter } from "./api-compat.routes.js";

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
    exportController,
    notificationController,
    systemConfigController,
    reportController,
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
  app.use("/api", createIdeasRouter({ ideaController, termsConsentService, reportController }));
  app.use("/api/export", createExportRouter({ exportController }));
  app.use("/api/notifications", createNotificationRouter({ notificationController }));
  app.use("/api/system-config", createSystemConfigRouter({ systemConfigController }));
  app.use(
    "/api",
    createApiCompatRouter({
      identityController,
      staffController,
      departmentController,
      categoryController,
      ideaController,
    })
  );
}

export { registerRoutes };