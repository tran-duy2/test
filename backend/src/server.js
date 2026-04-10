import "dotenv/config";
import { registerRoutes } from "./routes.js";
import { createApp } from "./app.js";
import { createContainer } from "./container.js";

const DEFAULT_PORT = 3000;
const MAX_PORT_RETRIES = 10;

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

function isAddressInUseError(error) {
  return Boolean(error) && typeof error === "object" && error.code === "EADDRINUSE";
}

function startServerWithPortFallback(appInstance, initialPort) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    let currentPort = initialPort;

    const tryListen = () => {
      const candidateServer = appInstance.listen(currentPort);

      candidateServer.once("listening", () => {
        resolve({ server: candidateServer, port: currentPort });
      });

      candidateServer.once("error", (error) => {
        if (isAddressInUseError(error) && attempts < MAX_PORT_RETRIES) {
          attempts += 1;
          currentPort += 1;
          console.warn(`Port ${currentPort - 1} is busy. Retrying on port ${currentPort}...`);
          return tryListen();
        }

        reject(error);
      });
    };

    tryListen();
  });
}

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

  const started = await startServerWithPortFallback(app, port);
  server = started.server;
  console.log(`Backend service is listening on http://localhost:${started.port}`);
} catch (error) {
  if (isAddressInUseError(error)) {
    console.error(`Failed to start backend service: all ports from ${port} to ${port + MAX_PORT_RETRIES} are in use.`);
  } else {
    console.error("Failed to connect to MongoDB:", error);
  }
  process.exit(1);
}