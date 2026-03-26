import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { ideaRepo as defaultIdeaRepo } from "./idea.repo.fixed.js";
import { attachmentRepo as defaultAttachmentRepo } from "./attachment.repo.js";
import { attachmentStorage as defaultAttachmentStorage } from "./attachment.storage.js";
import { categoryRepo as defaultCategoryRepo } from "../taxonomy/category.repo.js";
import { voteRepo as defaultVoteRepo } from "./vote.repo.js";
import { staffRepo as defaultStaffRepo } from "../organizational-directory/staff.repo.js";
import { ClosureService } from "../governance/closure.service.js";

const TITLE_MAX_LENGTH = 150;
const DESCRIPTION_MAX_LENGTH = 5000;
const DEFAULT_PAGE = 1;
const GLOBAL_LIST_LIMIT = 5;
const ANONYMOUS_VIEWER_ROLES = new Set(["ADMIN", "QA_MANAGER", "QA_COORDINATOR"]);

function normalizeRequiredText(value, field, { maxLength } = {}) {
if (value === undefined || value === null) {
throw AppError.badRequest(`Truong ${field} la bat buoc.`, { field }, "VALIDATION_ERROR");
}

const normalized = String(value).replace(/\s+/g, " ").trim();

if (!normalized) {
throw AppError.badRequest(`Truong ${field} khong duoc de trong.`, { field }, "VALIDATION_ERROR");
}

if (maxLength && normalized.length > maxLength) {
throw AppError.badRequest(
`Truong ${field} khong duoc vuot qua ${maxLength} ky tu.`,
{ field, maxLength },
"VALIDATION_ERROR"
);
}

return normalized;
}

function normalizeCategoryId(value) {
if (value === undefined || value === null || value === "") {
throw AppError.badRequest("Truong categoryId la bat buoc.", { field: "categoryId" }, "VALIDATION_ERROR");
}

if (!mongoose.isValidObjectId(value)) {
throw AppError.badRequest(
"Truong categoryId khong hop le.",
{ field: "categoryId", value },
"INVALID_IDENTIFIER"
);
}

return String(value);
}

function normalizeBoolean(value, field, defaultValue = false) {
if (value === undefined) {
return defaultValue;
}

if (typeof value === "boolean") {
return value;
}

if (value === "true") {
return true;
}

if (value === "false") {
return false;
}

throw AppError.badRequest(`Truong ${field} phai la boolean.`, { field, value }, "VALIDATION_ERROR");
}

function parsePositiveInteger(value, fallback) {
const numericValue = Number(value);

if (!Number.isInteger(numericValue) || numericValue <= 0) {
return fallback;
}

return numericValue;
}

function normalizeActorId(actor) {
const actorId = String(actor?.id ?? actor?.userId ?? "").trim();

if (!actorId) {
throw AppError.unauthorized("Ban chua dang nhap.", null, "AUTH_UNAUTHORIZED");
}

if (!mongoose.isValidObjectId(actorId)) {
throw AppError.unauthorized("Thong tin nguoi dung khong hop le.", { actorId }, "AUTH_UNAUTHORIZED");
}

return actorId;
}

function ensureValidIdentifier(id) {
if (!mongoose.isValidObjectId(id)) {
throw AppError.badRequest("Idea id khong hop le.", { id }, "INVALID_IDENTIFIER");
}
}

function extractDepartmentId(staff) {
if (!staff?.departmentId) {
return null;
}

if (typeof staff.departmentId === "object" && staff.departmentId._id) {
return String(staff.departmentId._id);
}

return String(staff.departmentId);
}

function toPlainObject(document) {
if (!document) {
return null;
}

if (typeof document.toJSON === "function") {
return document.toJSON();
}

const plain = { ...document };

if (plain._id && !plain.id) {
plain.id = String(plain._id);
}

delete plain._id;

return plain;
}

export class IdeaService {
constructor({
ideaRepo = defaultIdeaRepo,
  voteRepo = defaultVoteRepo,
attachmentRepo = defaultAttachmentRepo,
attachmentStorage = defaultAttachmentStorage,
categoryRepo = defaultCategoryRepo,
staffRepo = defaultStaffRepo,
closureService = new ClosureService(),
    viewService = null,
} = {}) {
this.ideaRepo = ideaRepo;
    this.voteRepo = voteRepo;
this.attachmentRepo = attachmentRepo;
this.attachmentStorage = attachmentStorage;
this.categoryRepo = categoryRepo;
this.staffRepo = staffRepo;
this.closureService = closureService;
    this.viewService = viewService;
}

serializeAttachment(attachment) {
const plain = toPlainObject(attachment);

return {
id: plain.id,
originalName: plain.originalName,
mimeType: plain.mimeType,
sizeBytes: plain.sizeBytes,
createdAt: plain.createdAt,
};
}

serializeCategory(category) {
const plain = toPlainObject(category);

if (!plain) {
return null;
}

return {
id: plain.id,
name: plain.name,
description: plain.description ?? null,
};
}

serializeAuthor(author) {
const plain = toPlainObject(author);

if (!plain) {
return null;
}

return {
id: plain.id,
displayName: plain.displayName ?? null,
role: plain.role ?? null,
};
}

serializeDepartment(department) {
const plain = toPlainObject(department);

if (!plain) {
return null;
}

return {
id: plain.id,
code: plain.code,
name: plain.name,
};
}

canRevealAnonymousIdentity(viewerContext) {
const viewerRole = String(viewerContext?.role ?? "").trim();
return ANONYMOUS_VIEWER_ROLES.has(viewerRole);
}

serializeIdeaForRead(idea, { attachments = [], viewerContext = null, includeAttachments = true } = {}) {
const serializedIdea = toPlainObject(idea);
const serializedAttachments = attachments.map((attachment) => this.serializeAttachment(attachment));
const attachmentCount =
serializedAttachments.length > 0 ? serializedAttachments.length : Number(serializedIdea?.attachmentCount ?? 0);
const shouldRevealIdentity = !serializedIdea?.isAnonymous || this.canRevealAnonymousIdentity(viewerContext);
const response = {
id: serializedIdea.id,
title: serializedIdea.title,
description: serializedIdea.description,
isAnonymous: Boolean(serializedIdea.isAnonymous),
createdAt: serializedIdea.createdAt,
updatedAt: serializedIdea.updatedAt,
attachmentCount,
      viewCount: Number(serializedIdea?.viewCount ?? 0),
category: this.serializeCategory(serializedIdea.categoryId),
author: shouldRevealIdentity ? this.serializeAuthor(serializedIdea.authorId) : null,
department: shouldRevealIdentity ? this.serializeDepartment(serializedIdea.departmentId) : null,
};

if (includeAttachments) {
response.attachments = serializedAttachments;
}

return response;
}

serializeIdeaWithAttachments(idea, attachments = []) {
const serializedIdea = toPlainObject(idea);
const serializedAttachments = attachments.map((attachment) => this.serializeAttachment(attachment));
const attachmentCount =
serializedAttachments.length > 0 ? serializedAttachments.length : Number(serializedIdea?.attachmentCount ?? 0);

return {
...serializedIdea,
attachmentCount,
attachments: serializedAttachments,
};
}

serializeMostPopularIdea(idea, viewerContext = null) {
    const serializedIdea = this.serializeIdeaForRead(idea, { viewerContext, includeAttachments: false });
    const plainIdea = toPlainObject(idea);

    return {
      ...serializedIdea,
      upVotesCount: Number(plainIdea?.upCount ?? 0),
      downVotesCount: Number(plainIdea?.downCount ?? 0),
      popularityScore: Number(plainIdea?.score ?? 0),
    };
  }

  serializeMostPopularIdea(idea, viewerContext = null) {
    const serializedIdea = this.serializeIdeaForRead(idea, { viewerContext, includeAttachments: false });
    const plainIdea = toPlainObject(idea);

    return {
      ...serializedIdea,
      upVotesCount: Number(plainIdea?.upCount ?? 0),
      downVotesCount: Number(plainIdea?.downCount ?? 0),
      popularityScore: Number(plainIdea?.score ?? 0),
    };
  }

async cleanupTemporaryFiles(files = []) {
if (!Array.isArray(files) || files.length === 0) {
return;
}

await Promise.allSettled([this.attachmentStorage.deleteUploadedFiles(files)]);
}

async getMostViewed(query = {}, viewerContext = null) {
    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const result = await this.ideaRepo.findMostViewed({
      page,
      limit: GLOBAL_LIST_LIMIT,
    });

    return {
      ...result,
      items: result.items.map((idea) =>
        this.serializeIdeaForRead(idea, { viewerContext, includeAttachments: false })
      ),
    };
  }
async getMostPopular(query = {}, viewerContext = null) {
    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const activeAcademicYear = await this.closureService.getActiveAcademicYearOrThrow();
    const result = await this.ideaRepo.findMostPopular({
      academicYearId: String(activeAcademicYear._id),
      page,
      limit: GLOBAL_LIST_LIMIT,
    });

    return {
      ...result,
      items: result.items.map((idea) => this.serializeMostPopularIdea(idea, viewerContext)),
    };
  }

async cleanupFailedCreate(ideaId, temporaryFiles = [], movedFiles = []) {
const directoryPaths = [...new Set(movedFiles.map((file) => file?.directoryPath).filter(Boolean))];

await Promise.allSettled([
this.attachmentStorage.deleteUploadedFiles(movedFiles),
this.attachmentStorage.deleteUploadedFiles(temporaryFiles),
]);

await Promise.allSettled(
directoryPaths.map((directoryPath) => this.attachmentStorage.deleteDirectoryIfEmpty(directoryPath))
);

if (!ideaId) {
return;
}

await Promise.allSettled([this.attachmentRepo.deleteByIdeaId(ideaId), this.ideaRepo.deleteById(ideaId)]);
}

async ensureCategoryExists(categoryId) {
const category = await this.categoryRepo.findById(categoryId);

if (!category) {
throw AppError.notFound("Khong tim thay category.", { categoryId }, "CATEGORY_NOT_FOUND");
}

return category;
}

async getActiveStaff(actorId) {
const staff = await this.staffRepo.findById(actorId);

if (!staff) {
throw AppError.notFound("Khong tim thay staff.", { id: actorId }, "STAFF_NOT_FOUND");
}

if (staff.status && staff.status !== "ACTIVE") {
throw AppError.forbidden(
"Tai khoan khong o trang thai hoat dong.",
{ staffId: actorId, status: staff.status },
"STAFF_INACTIVE"
);
}

return staff;
}

async listGlobalIdeas(query = {}, viewerContext = null) {
const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
const result = await this.ideaRepo.findAll({
page,
limit: GLOBAL_LIST_LIMIT,
sort: { createdAt: -1 },
});

return {
...result,
items: result.items.map((idea) =>
this.serializeIdeaForRead(idea, { viewerContext, includeAttachments: false })
),
};
}


async getMostPopular(query = {}, viewerContext = null) {
  const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
  const activeAcademicYear = await this.closureService.getActiveAcademicYearOrThrow();
  const result = await this.ideaRepo.findMostPopular({
    academicYearId: String(activeAcademicYear._id),
    page,
    limit: GLOBAL_LIST_LIMIT,
  });

  return {
    ...result,
    items: result.items.map((idea) => this.serializeMostPopularIdea(idea, viewerContext)),
  };
}

async getIdeaDetail(id, viewerContext = null) {
ensureValidIdentifier(id);

const [idea, attachments] = await Promise.all([
this.ideaRepo.findDetailById(id),
this.attachmentRepo.findByIdeaId(id),
]);

if (!idea) {
throw AppError.notFound("Khong tim thay idea.", { id }, "IDEA_NOT_FOUND");
}

    const viewerId = String(viewerContext?.id ?? viewerContext?.userId ?? "").trim();

    if (this.viewService && mongoose.isValidObjectId(viewerId)) {
      const viewResult = await this.viewService.recordView({ ideaId: id, viewerId });

      if (viewResult?.counted) {
        idea.viewCount = Number(idea.viewCount ?? 0) + 1;
      }
    }



const [summary, currentVote] = await Promise.all([
      this.voteRepo.summarizeByIdeaId(id),
      mongoose.isValidObjectId(viewerId) ? this.voteRepo.findByIdeaAndVoter(id, viewerId) : Promise.resolve(null),
    ]);

    return {
      ...this.serializeIdeaForRead(idea, { attachments, viewerContext }),
      myVote: currentVote?.type ?? null,
      upVotesCount: Number(summary.upCount ?? 0),
      downVotesCount: Number(summary.downCount ?? 0),
      popularityScore: Number(summary.score ?? 0),
    };
}



async createIdea(payload = {}, actor = null, files = []) {
const uploadedFiles = Array.isArray(files) ? files : [];
let idea = null;
let movedFiles = [];

try {
const actorId = normalizeActorId(actor);
const title = normalizeRequiredText(payload.title, "title", { maxLength: TITLE_MAX_LENGTH });
const description = normalizeRequiredText(payload.description, "description", {
maxLength: DESCRIPTION_MAX_LENGTH,
});
const categoryId = normalizeCategoryId(payload.categoryId);
const isAnonymous = normalizeBoolean(payload.isAnonymous, "isAnonymous", false);

const [staff, activeAcademicYear] = await Promise.all([
this.getActiveStaff(actorId),
this.closureService.getActiveAcademicYearOrThrow(),
this.ensureCategoryExists(categoryId),
]);

const now = new Date();

if (now.getTime() > activeAcademicYear.closureDate.getTime()) {
throw AppError.conflict(
"Da qua han nop idea.",
{ closureDate: activeAcademicYear.closureDate },
"IDEA_SUBMISSION_CLOSED"
);
}

idea = await this.ideaRepo.create({
title,
description,
categoryId,
authorId: actorId,
departmentId: extractDepartmentId(staff),
academicYearId: String(activeAcademicYear._id),
isAnonymous,
});

if (uploadedFiles.length === 0) {
return this.serializeIdeaWithAttachments(idea, []);
}

movedFiles = await this.attachmentStorage.moveFilesToIdeaDirectory(uploadedFiles, idea._id);

const attachmentRecords = this.attachmentStorage.buildAttachmentRecords(movedFiles, {
ideaId: idea._id,
uploaderId: actorId,
});

const createdAttachments = await this.attachmentRepo.createMany(attachmentRecords);
const updatedIdea =
(await this.ideaRepo.updateById(idea._id, { attachmentCount: createdAttachments.length })) ?? idea;

return this.serializeIdeaWithAttachments(updatedIdea, createdAttachments);
} catch (error) {
const createdIdeaId = idea?._id ?? idea?.id ?? null;

if (Array.isArray(error?.movedFiles) && error.movedFiles.length > 0) {
movedFiles = [...movedFiles, ...error.movedFiles];
}

await this.cleanupFailedCreate(createdIdeaId, uploadedFiles, movedFiles);

if (createdIdeaId) {
throw new AppError("Khong the luu tep dinh kem.", 500, "UPLOAD_FAILED");
}

throw error;
}
}
}