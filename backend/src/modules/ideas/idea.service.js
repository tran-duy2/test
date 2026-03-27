import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { ideaRepo as defaultIdeaRepo } from "./idea.repo.fixed.js";
import { attachmentRepo as defaultAttachmentRepo } from "./attachment.repo.js";
import { attachmentStorage as defaultAttachmentStorage } from "./attachment.storage.js";
import { categoryRepo as defaultCategoryRepo } from "../taxonomy/category.repo.js";
import { voteRepo as defaultVoteRepo } from "./vote.repo.js";
import { staffRepo as defaultStaffRepo } from "../organizational-directory/staff.repo.js";
import { departmentRepo as defaultDepartmentRepo } from "../organizational-directory/department.repo.js";
import { ClosureService } from "../governance/closure.service.js";

const TITLE_MAX_LENGTH = 150;
const DESCRIPTION_MAX_LENGTH = 5000;
const DEFAULT_PAGE = 1;
const GLOBAL_LIST_LIMIT = 5;
const ANONYMOUS_VIEWER_ROLES = new Set(["ADMIN"]);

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

function normalizeCategoryIds(value, fallbackCategoryId = undefined) {
const source = value ?? fallbackCategoryId;

if (source === undefined || source === null || source === "") {
throw AppError.badRequest("Truong categoryIds la bat buoc.", { field: "categoryIds" }, "VALIDATION_ERROR");
}

const rawList = Array.isArray(source) ? source : [source];
const normalized = [...new Set(rawList.map((item) => String(item).trim()).filter(Boolean))];

if (normalized.length === 0) {
throw AppError.badRequest("Truong categoryIds la bat buoc.", { field: "categoryIds" }, "VALIDATION_ERROR");
}

for (const categoryId of normalized) {
if (!mongoose.isValidObjectId(categoryId)) {
throw AppError.badRequest(
"Truong categoryIds khong hop le.",
{ field: "categoryIds", value: categoryId },
"INVALID_IDENTIFIER"
);
}
}

return normalized;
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

function ensureValidAttachmentIdentifier(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw AppError.badRequest("Attachment id khong hop le.", { id }, "INVALID_IDENTIFIER");
  }
}

function normalizeOptionalObjectId(value, field) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return undefined;
  }
  const normalized = String(value).trim();
  if (!mongoose.isValidObjectId(normalized)) {
    throw AppError.badRequest(`Truong ${field} khong hop le.`, { field, value }, "INVALID_IDENTIFIER");
  }
  return normalized;
}

function normalizeDateFilter({ fromDate, toDate } = {}) {
  let startDate;
  let endDate;
  if (fromDate !== undefined && String(fromDate).trim() !== "") {
    const parsed = new Date(String(fromDate));
    if (Number.isNaN(parsed.getTime())) {
      throw AppError.badRequest("Truong fromDate khong hop le.", { fromDate }, "VALIDATION_ERROR");
    }
    parsed.setHours(0, 0, 0, 0);
    startDate = parsed;
  }
  if (toDate !== undefined && String(toDate).trim() !== "") {
    const parsed = new Date(String(toDate));
    if (Number.isNaN(parsed.getTime())) {
      throw AppError.badRequest("Truong toDate khong hop le.", { toDate }, "VALIDATION_ERROR");
    }
    parsed.setHours(23, 59, 59, 999);
    endDate = parsed;
  }
  if (startDate && endDate && startDate.getTime() > endDate.getTime()) {
    throw AppError.badRequest("fromDate khong duoc lon hon toDate.", null, "VALIDATION_ERROR");
  }
  return { fromDate: startDate, toDate: endDate };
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

function extractIdentifier(value) {
  if (!value) {
    return null;
  }
  if (typeof value === "object" && value.id) {
    return String(value.id);
  }
  if (typeof value === "object" && value._id) {
    return String(value._id);
  }
  return String(value);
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
departmentRepo = defaultDepartmentRepo,
closureService = new ClosureService(),
    viewService = null,
    mailerService = null,
    notificationService = null,
} = {}) {
this.ideaRepo = ideaRepo;
    this.voteRepo = voteRepo;
this.attachmentRepo = attachmentRepo;
this.attachmentStorage = attachmentStorage;
this.categoryRepo = categoryRepo;
this.staffRepo = staffRepo;
this.departmentRepo = departmentRepo;
this.closureService = closureService;
    this.viewService = viewService;
    this.mailerService = mailerService;
    this.notificationService = notificationService;
}

serializeAttachment(attachment) {
const plain = toPlainObject(attachment);
const ideaId = extractIdentifier(plain?.ideaId ?? attachment?.ideaId);

return {
id: plain.id,
originalName: plain.originalName,
mimeType: plain.mimeType,
sizeBytes: plain.sizeBytes,
downloadUrl: ideaId ? `/api/ideas/${ideaId}/attachments/${plain.id}/download` : null,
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
const serializedCategories = Array.isArray(serializedIdea?.categoryIds)
? serializedIdea.categoryIds.map((category) => this.serializeCategory(category)).filter(Boolean)
: [];
const fallbackCategory = this.serializeCategory(serializedIdea.categoryId);
const categories = serializedCategories.length > 0 ? serializedCategories : fallbackCategory ? [fallbackCategory] : [];
const response = {
id: serializedIdea.id,
title: serializedIdea.title,
description: serializedIdea.description,
isAnonymous: Boolean(serializedIdea.isAnonymous),
createdAt: serializedIdea.createdAt,
updatedAt: serializedIdea.updatedAt,
attachmentCount,
      viewCount: Number(serializedIdea?.viewCount ?? 0),
      uniqueViewCount: Number(serializedIdea?.uniqueViewCount ?? 0),
category: categories[0] ?? null,
categories,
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
    const score = Number(plainIdea?.score ?? 0);

    return {
      ...serializedIdea,
      upVotesCount: Number(plainIdea?.upCount ?? 0),
      downVotesCount: Number(plainIdea?.downCount ?? 0),
      score,
      popularityScore: score,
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
    const categoryId = normalizeOptionalObjectId(query.categoryId, "categoryId");
    const departmentId = normalizeOptionalObjectId(query.departmentId, "departmentId");
    const { fromDate, toDate } = normalizeDateFilter(query);
    const result = await this.ideaRepo.findMostViewed({
      page,
      limit: GLOBAL_LIST_LIMIT,
      categoryId,
      departmentId,
      fromDate,
      toDate,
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
    const categoryId = normalizeOptionalObjectId(query.categoryId, "categoryId");
    const departmentId = normalizeOptionalObjectId(query.departmentId, "departmentId");
    const { fromDate, toDate } = normalizeDateFilter(query);
    let activeAcademicYear = null;
    try {
      activeAcademicYear = await this.closureService.getActiveAcademicYearOrThrow();
    } catch (error) {
      // Keep feed usable when admin has not configured an active academic year yet.
      if (error?.code === "NO_ACTIVE_ACADEMIC_YEAR") {
        return {
          items: [],
          page,
          limit: GLOBAL_LIST_LIMIT,
          total: 0,
          totalPages: 1,
        };
      }
      throw error;
    }
    const result = await this.ideaRepo.findMostPopular({
      academicYearId: String(activeAcademicYear._id),
      page,
      limit: GLOBAL_LIST_LIMIT,
      categoryId,
      departmentId,
      fromDate,
      toDate,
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

async ensureCategoriesExist(categoryIds = []) {
const checks = await Promise.all(categoryIds.map((categoryId) => this.categoryRepo.findById(categoryId)));
const missingIds = categoryIds.filter((_categoryId, index) => !checks[index]);

if (missingIds.length > 0) {
throw AppError.notFound("Khong tim thay category.", { categoryIds: missingIds }, "CATEGORY_NOT_FOUND");
}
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
const categoryId = normalizeOptionalObjectId(query.categoryId, "categoryId");
const departmentId = normalizeOptionalObjectId(query.departmentId, "departmentId");
const { fromDate, toDate } = normalizeDateFilter(query);
const result = await this.ideaRepo.findAll({
page,
limit: GLOBAL_LIST_LIMIT,
sort: { createdAt: -1 },
categoryId,
departmentId,
fromDate,
toDate,
});

return {
...result,
items: result.items.map((idea) =>
this.serializeIdeaForRead(idea, { viewerContext, includeAttachments: false })
),
};
}

async getFeedFilters() {
  const [categories, departments] = await Promise.all([
    this.categoryRepo.findAll({ page: 1, limit: 200, sort: { name: 1 } }),
    this.departmentRepo.findAll({ page: 1, limit: 200, sort: { name: 1 }, isActive: true }),
  ]);

  return {
    categories: categories.items.map((item) => ({
      id: String(item.id ?? item._id),
      name: item.name,
    })),
    departments: departments.items.map((item) => ({
      id: String(item.id ?? item._id),
      code: item.code,
      name: item.name,
    })),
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
      if (viewResult?.uniqueCounted) {
        idea.uniqueViewCount = Number(idea.uniqueViewCount ?? 0) + 1;
      }
    }



const [summary, currentVote] = await Promise.all([
      this.voteRepo.summarizeByIdeaId(id),
      mongoose.isValidObjectId(viewerId) ? this.voteRepo.findByIdeaAndVoter(id, viewerId) : Promise.resolve(null),
    ]);

    const score = Number(summary.score ?? 0);
    return {
      ...this.serializeIdeaForRead(idea, { attachments, viewerContext }),
      myVote: currentVote?.type ?? null,
      upVotesCount: Number(summary.upCount ?? 0),
      downVotesCount: Number(summary.downCount ?? 0),
      score,
      popularityScore: score,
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
const categoryIds = normalizeCategoryIds(payload.categoryIds, payload.categoryId);
const isAnonymous = normalizeBoolean(payload.isAnonymous, "isAnonymous", false);

const [staff, activeAcademicYear] = await Promise.all([
this.getActiveStaff(actorId),
this.closureService.getActiveAcademicYearOrThrow(),
this.ensureCategoriesExist(categoryIds),
]);

const now = new Date();

if (now.getTime() > activeAcademicYear.closureDate.getTime()) {
throw AppError.conflict(
"Da qua han nop idea.",
{ closureDate: activeAcademicYear.closureDate },
"IDEA_SUBMISSION_CLOSED"
);
}

const primaryCategoryId = categoryIds[0];

idea = await this.ideaRepo.create({
title,
description,
categoryId: primaryCategoryId,
categoryIds,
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

      await this.notifyCoordinatorForNewIdea({
        idea: updatedIdea,
        staff,
      });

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

async updateIdea(id, payload = {}, actor = null) {
ensureValidIdentifier(id);
const actorId = normalizeActorId(actor);
const idea = await this.ideaRepo.findById(id);

if (!idea) {
throw AppError.notFound("Khong tim thay idea.", { id }, "IDEA_NOT_FOUND");
}

const viewerRole = String(actor?.role ?? "").trim();
const canManageAnyIdea = viewerRole === "ADMIN" || viewerRole === "QA_MANAGER";
if (!canManageAnyIdea && String(idea.authorId) !== actorId) {
throw AppError.forbidden("Ban khong co quyen sua idea nay.", { id }, "FORBIDDEN");
}

const academicYear = await this.closureService.getAcademicYearByIdOrThrow(idea.academicYearId);
if (Date.now() > new Date(academicYear.closureDate).getTime()) {
throw AppError.conflict("Da qua han sua idea.", { closureDate: academicYear.closureDate }, "IDEA_EDIT_CLOSED");
}

const patch = {};
if (payload.title !== undefined) {
patch.title = normalizeRequiredText(payload.title, "title", { maxLength: TITLE_MAX_LENGTH });
}
if (payload.description !== undefined) {
patch.description = normalizeRequiredText(payload.description, "description", {
maxLength: DESCRIPTION_MAX_LENGTH,
});
}
if (payload.isAnonymous !== undefined) {
patch.isAnonymous = normalizeBoolean(payload.isAnonymous, "isAnonymous", false);
}
if (payload.categoryIds !== undefined || payload.categoryId !== undefined) {
const categoryIds = normalizeCategoryIds(payload.categoryIds, payload.categoryId);
await this.ensureCategoriesExist(categoryIds);
patch.categoryIds = categoryIds;
patch.categoryId = categoryIds[0];
}

if (Object.keys(patch).length === 0) {
const latestIdea = await this.ideaRepo.findDetailById(id);
return this.serializeIdeaForRead(latestIdea, { viewerContext: actor, includeAttachments: false });
}

const updatedIdea = await this.ideaRepo.updateById(id, patch);
const detailedIdea = await this.ideaRepo.findDetailById(updatedIdea.id ?? updatedIdea._id);
return this.serializeIdeaForRead(detailedIdea ?? updatedIdea, { viewerContext: actor, includeAttachments: false });
}

async deleteIdea(id, actor = null) {
ensureValidIdentifier(id);
const actorId = normalizeActorId(actor);
const viewerRole = String(actor?.role ?? "").trim();
const canDeleteAnyIdea = viewerRole === "ADMIN" || viewerRole === "QA_MANAGER";
const idea = await this.ideaRepo.findById(id);

if (!idea) {
throw AppError.notFound("Khong tim thay idea.", { id }, "IDEA_NOT_FOUND");
}

if (!canDeleteAnyIdea && String(idea.authorId) !== actorId) {
throw AppError.forbidden("Ban khong co quyen xoa idea nay.", { id }, "FORBIDDEN");
}

await Promise.all([this.attachmentRepo.deleteByIdeaId(id), this.ideaRepo.deleteById(id)]);
}

  async getAttachmentDownloadPayload(ideaId, attachmentId, actor = null) {
    ensureValidIdentifier(ideaId);
    ensureValidAttachmentIdentifier(attachmentId);
    normalizeActorId(actor);

    const [idea, attachment] = await Promise.all([
      this.ideaRepo.findById(ideaId),
      this.attachmentRepo.findById(attachmentId),
    ]);

    if (!idea) {
      throw AppError.notFound("Khong tim thay idea.", { id: ideaId }, "IDEA_NOT_FOUND");
    }

    if (!attachment || String(attachment.ideaId) !== String(ideaId)) {
      throw AppError.notFound(
        "Khong tim thay tep dinh kem.",
        { ideaId, attachmentId },
        "ATTACHMENT_NOT_FOUND"
      );
    }

    const source = await this.attachmentStorage.resolveDownloadSource(attachment.storagePath);
    if (!source) {
      throw AppError.notFound(
        "Tep dinh kem khong ton tai.",
        { attachmentId },
        "ATTACHMENT_FILE_NOT_FOUND"
      );
    }

    return {
      source,
      originalName: attachment.originalName,
      mimeType: attachment.mimeType,
    };
  }

  async notifyCoordinatorForNewIdea({ idea, staff }) {
    const departmentId = staff?.departmentId?._id ?? staff?.departmentId ?? null;
    if (!this.mailerService || !departmentId) {
      return;
    }

    try {
      const coordinator = await this.staffRepo.findCoordinatorByDepartment(departmentId, staff?.id ?? staff?._id);
      if (!coordinator?.email) {
        return;
      }

      const ideaId = String(idea?.id ?? idea?._id ?? "");
      const authorName = staff?.displayName || staff?.email || "Staff";
      const departmentName = staff?.departmentId?.name || "Department";
      const subject = `[UniIdeas] New idea submitted in ${departmentName}`;
      const text = [
        `Hello ${coordinator.displayName || "QA Coordinator"},`,
        "",
        `${authorName} submitted a new idea in ${departmentName}.`,
        `Title: ${idea?.title || "(No title)"}`,
        `Idea ID: ${ideaId}`,
      ].join("\n");

      await this.mailerService.sendMail({
        to: coordinator.email,
        subject,
        text,
      });

      if (this.notificationService) {
        await this.notificationService.notifyUser({
          recipientId: coordinator.id ?? coordinator._id,
          type: "IDEA_SUBMITTED",
          title: "New idea submitted",
          message: `${authorName} submitted: ${idea?.title || "(No title)"}`,
          link: ideaId ? `/ideas/${ideaId}` : null,
          meta: { ideaId, departmentId: String(departmentId) },
        });
      }
    } catch (error) {
      console.error("Failed to send new idea notification email:", error);
    }
  }
}