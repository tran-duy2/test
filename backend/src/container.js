import { MongoClient } from "./database/mongo-client.js";
import { AuthService } from "./modules/identity-access/auth.service.js";
import { IdentityController } from "./modules/identity-access/identity.controller.js";
import { AcademicYearService } from "./modules/governance/academic-year.service.js";
import { ClosureService } from "./modules/governance/closure.service.js";
import { AcademicYearController } from "./modules/governance/academic-year.controller.js";
import { categoryRepo } from "./modules/taxonomy/category.repo.js";
import { CategoryService } from "./modules/taxonomy/category.service.js";
import { CategoryController } from "./modules/taxonomy/category.controller.js";

function createContainer() {
  const mongoClient = new MongoClient({
    uri: process.env.MONGODB_URI,
  });

  // Services
  const authService = new AuthService();
  const academicYearService = new AcademicYearService();
  const closureService = new ClosureService();
  const categoryService = new CategoryService({ categoryRepo });
  // Controllers
  const identityController = new IdentityController({
    authService,
  });
  const academicYearController = new AcademicYearController({
    academicYearService,
  });
  const categoryController = new CategoryController({
    categoryService,
  });
  return {
    controllers: {
      identityController,
      academicYearController,
      categoryController,
    },
    database: {
      mongoClient,
    },
    services: {
      authService,
      academicYearService,
      closureService,
      categoryService,
    },
  };
}

export { createContainer };