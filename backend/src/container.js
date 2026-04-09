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
import { DepartmentStateService } from "./modules/organizational-directory/department-state.service.js";
import { categoryRepo } from "./modules/taxonomy/category.repo.js";
import { CategoryService } from "./modules/taxonomy/category.service.js";
import { CategoryController } from "./modules/taxonomy/category.controller.js";
import { ideaRepo } from "./modules/ideas/idea.repo.js";
import { voteRepo } from "./modules/ideas/vote.repo.js";
import { attachmentRepo } from "./modules/ideas/attachment.repo.js";
import { attachmentStorage } from "./modules/ideas/attachment.storage.js";
import { commentRepo } from "./modules/ideas/comment.repo.js";
import { viewRepo } from "./modules/ideas/view.repo.js";
import { ViewService } from "./modules/ideas/view.service.js";
import { CommentService } from "./modules/ideas/comment.service.js";
import { VoteService } from "./modules/ideas/vote.service.js";
import { IdeaService } from "./modules/ideas/idea.service.js";
import { IdeaController } from "./modules/ideas/idea.controller.js";
import { termsConsentRepo } from "./modules/terms-consent/terms-consent.repo.js";
import { TermsConsentService } from "./modules/terms-consent/terms-consent.service.js";
import { TermsConsentController } from "./modules/terms-consent/terms-consent.controller.js";
import { ExportService } from "./modules/export/export.service.js";
import { ExportController } from "./modules/export/export.controller.js";
import { notificationRepo } from "./modules/notifications/notification.repo.js";
import { NotificationService } from "./modules/notifications/notification.service.js";
import { NotificationController } from "./modules/notifications/notification.controller.js";
import { systemConfigRepo } from "./modules/system-config/system-config.repo.js";
import { SystemConfigService } from "./modules/system-config/system-config.service.js";
import { SystemConfigController } from "./modules/system-config/system-config.controller.js";
import { reportRepo } from "./modules/moderation/report.repo.js";
import { ReportService } from "./modules/moderation/report.service.js";
import { ReportController } from "./modules/moderation/report.controller.js";

function createContainer() {
  const mongoClient = new MongoClient({
    uri: process.env.MONGODB_URI,
  });
  const notificationService = new NotificationService({ notificationRepo });
  const systemConfigService = new SystemConfigService({ systemConfigRepo });
  const closureService = new ClosureService();
  const reportService = new ReportService({ reportRepo, ideaRepo, commentRepo, attachmentRepo, closureService });

  // Services
  const authService = new AuthService({
    staffRepoAdapter: staffRepo,
    departmentRepoAdapter: departmentRepo,
  });
  const academicYearService = new AcademicYearService();
  const departmentStateService = new DepartmentStateService({ departmentRepo, staffRepo });
  const departmentService = new DepartmentService({ departmentRepo, staffRepo, departmentStateService });
  const staffService = new StaffService({ staffRepo, departmentRepo, departmentStateService });
  const categoryService = new CategoryService({ categoryRepo });
  const viewService = new ViewService({ viewRepo, ideaRepo });
  const commentService = new CommentService({
    commentRepo,
    ideaRepo,
    staffRepo,
    closureService,
    notificationService,
  });
  const voteService = new VoteService({
    voteRepo,
    ideaRepo,
    staffRepo,
    closureService,
  });
  const termsConsentService = new TermsConsentService({
    termsConsentRepo,
  });
  const ideaService = new IdeaService({
    ideaRepo,
    voteRepo,
    attachmentRepo,
    attachmentStorage,
    categoryRepo,
    staffRepo,
    closureService,
    viewService,
    notificationService,
  });
  const exportService = new ExportService();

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
    ideaService,
    commentService,
    voteService,
  });
  const termsConsentController = new TermsConsentController({
    termsConsentService,
  });
  const exportController = new ExportController({
    exportService,
  });
  const notificationController = new NotificationController({
    notificationService,
  });
  const systemConfigController = new SystemConfigController({
    systemConfigService,
  });
  const reportController = new ReportController({
    reportService,
  });

  return {
    controllers: {
      identityController,
      academicYearController,
      departmentController,
      staffController,
      categoryController,
      ideaController,
      termsConsentController,
      exportController,
      notificationController,
      systemConfigController,
      reportController,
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
      attachmentRepo,
    attachmentStorage,
      viewService,
      commentService,
      voteService,
      ideaService,
      termsConsentService,
      exportService,
      notificationService,
      systemConfigService,
      reportService,
      departmentStateService,
    },
  };
}

export { createContainer };
