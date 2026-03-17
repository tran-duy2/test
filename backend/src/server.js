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
      categoryController: container.controllers.categoryController,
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