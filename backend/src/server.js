import "dotenv/config";
import { registerRoutes } from "./routes.js";
import { createApp } from "./app.js";
import { createContainer } from "./container.js";

const DEFAULT_PORT = 3000;

const port = Number(process.env.PORT ?? DEFAULT_PORT);

const container = createContainer();
const app = createApp({
  configure(appInstance) {
    registerRoutes(appInstance, {
      identityController: container.controllers.identityController,
      academicYearController: container.controllers.academicYearController,
      departmentController: container.controllers.departmentController,
      staffController: container.controllers.staffController,
      categoryController: container.controllers.categoryController,
      ideaController: container.controllers.ideaController,
      termsConsentController: container.controllers.termsConsentController,
      termsConsentService: container.services.termsConsentService,
      exportController: container.controllers.exportController,
      notificationController: container.controllers.notificationController,
      systemConfigController: container.controllers.systemConfigController,
      reportController: container.controllers.reportController,
    });
  },
});
let server;

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down backend service...`);

  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }

  await container.database.mongoClient.disconnect();
  process.exit(0);
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

try {
  await container.database.mongoClient.connect();
  console.log("MongoDB connected");

  server = app.listen(port, () => {
    console.log(`Backend service is listening on http://localhost:${port}`);
  });

  server.on("error", (error) => {
    console.error("Failed to start backend service:", error);
    process.exit(1);
  });
} catch (error) {
  console.error("Failed to connect to MongoDB:", error);
  process.exit(1);
}