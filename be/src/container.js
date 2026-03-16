import { MongoClient } from "./database/mongo-client.js";
import { AuthService } from "./modules/identity-access/auth.service.js";
import { IdentityController } from "./modules/identity-access/identity.controller.js";
import { AcademicYearService } from "./modules/governance/academic-year.service.js";
import { ClosureService } from "./modules/governance/closure.service.js";
import { AcademicYearController } from "./modules/governance/academic-year.controller.js";
function createContainer() {
  const mongoClient = new MongoClient({
    uri: process.env.MONGODB_URI,
  });

  // Services
  const authService = new AuthService();
  const academicYearService = new AcademicYearService();
  const closureService = new ClosureService();
  // Controllers
  const identityController = new IdentityController({
    authService,
  });
 const academicYearController = new AcademicYearController({
    academicYearService,
  });
  return {
    controllers: {
      identityController,
      academicYearController,
    },
    database: {
      mongoClient,
    },
    services: {
      authService,
      academicYearService,
      closureService,
    },
  };
}

export { createContainer };