import { MongoClient } from "./database/mongo-client.js";
import { AuthService } from "./modules/identity-access/auth.service.js";
import { IdentityController } from "./modules/identity-access/identity.controller.js";

function createContainer() {
  const mongoClient = new MongoClient({
    uri: process.env.MONGODB_URI,
  });

  // Services
  const authService = new AuthService();

  // Controllers
  const identityController = new IdentityController({
    authService,
  });

  return {
    controllers: {
      identityController,
    },
    database: {
      mongoClient,
    },
    services: {
      authService,
    },
  };
}

export { createContainer };