import { MongoClient } from "./database/mongo-client.js";
import { AuthService } from "./modules/identity-access/auth.service.js";
import { IdentityController } from "./modules/identity-access/identity.controller.js";
import { AcademicYearService } from "./modules/governance/academic-year.service.js";
import { ClosureService } from "./modules/governance/closure.service.js";
import { AcademicYearController } from "./modules/governance/academic-year.controller.js";
import { departmentRepo } from "./modules/organizational-directory/department.repo.js";
import { DepartmentService } from "./modules/organizational-directory/department.service.js";
import { DepartmentController } from "./modules/organizational-directory/department.controller.js";
import { staffRepo } from "./modules/organizational-directory/staff.repo.js";
import { StaffService } from "./modules/organizational-directory/staff.service.js";
import { StaffController } from "./modules/organizational-directory/staff.controller.js";
import { categoryRepo } from "./modules/taxonomy/category.repo.js";
import { CategoryService } from "./modules/taxonomy/category.service.js";
import { CategoryController } from "./modules/taxonomy/category.controller.js";
import { ideaRepo } from "./modules/ideas/idea.repo.js";
import { IdeaService } from "./modules/ideas/idea.service.js";
import { IdeaController } from "./modules/ideas/idea.controller.js";
import { commentRepo } from "./modules/ideas/comment.repo.js";
import { viewRepo } from "./modules/ideas/view.repo.js";
import { ViewService } from "./modules/ideas/view.service.js";
import { CommentService } from "./modules/ideas/comment.service.js";
import { attachmentRepo } from "./modules/ideas/attachment.repo.js";
import { attachmentStorage } from "./modules/ideas/attachment.storage.js";
import { voteRepo } from "./modules/ideas/vote.repo.js";
import { VoteService } from "./modules/ideas/vote.service.js";

function createContainer() {
  const mongoClient = new MongoClient({
    uri: process.env.MONGODB_URI,
  });

  // Services
  const authService = new AuthService();
  const academicYearService = new AcademicYearService();
  const closureService = new ClosureService();
  const departmentService = new DepartmentService({ departmentRepo });
  const staffService = new StaffService({ staffRepo, departmentRepo });
  const categoryService = new CategoryService({ categoryRepo });
  const viewService = new ViewService({ viewRepo, ideaRepo });
  const commentService = new CommentService({
    commentRepo,
    ideaRepo,
    staffRepo,
    closureService,
  });
   const voteService = new VoteService({
    voteRepo,
    ideaRepo,
    staffRepo,
  });
 const ideaService = new IdeaService({
    ideaRepo,
    attachmentRepo,
    attachmentStorage,
    categoryRepo,
    staffRepo,
    closureService,
    viewService,
  });
  

  // Controllers
  const identityController = new IdentityController({
    authService,
  });
  const academicYearController = new AcademicYearController({
    academicYearService,
  });
  const departmentController = new DepartmentController({
    departmentService,
  });
  const staffController = new StaffController({
    staffService,
  });
  const categoryController = new CategoryController({
    categoryService,
  });
   const ideaController = new IdeaController({
    commentService,
        voteService,
    ideaService,
  });

  return {
    controllers: {
      identityController,
      academicYearController,
      departmentController,
      staffController,
      categoryController,
      ideaController,
    },
    database: {
      mongoClient,
    },
    services: {
      authService,
      academicYearService,
      closureService,
      departmentService,
      staffService,
      categoryService,
      commentService,
      viewService,
            voteService,
      ideaService,
    },
  };
}

export { createContainer };