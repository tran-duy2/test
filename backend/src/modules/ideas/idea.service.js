import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { ideaRepo as defaultIdeaRepo } from "./idea.repo.js";
import { categoryRepo as defaultCategoryRepo } from "../taxonomy/category.repo.js";
import { staffRepo as defaultStaffRepo } from "../organizational-directory/staff.repo.js";
import { ClosureService } from "../governance/closure.service.js";

const TITLE_MAX_LENGTH = 150;
const DESCRIPTION_MAX_LENGTH = 5000;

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

function extractDepartmentId(staff) {
  if (!staff?.departmentId) {
    return null;
  }

  if (typeof staff.departmentId === "object" && staff.departmentId._id) {
    return String(staff.departmentId._id);
  }

  return String(staff.departmentId);
}

export class IdeaService {
  constructor({
    ideaRepo = defaultIdeaRepo,
    categoryRepo = defaultCategoryRepo,
    staffRepo = defaultStaffRepo,
    closureService = new ClosureService(),
  } = {}) {
    this.ideaRepo = ideaRepo;
    this.categoryRepo = categoryRepo;
    this.staffRepo = staffRepo;
    this.closureService = closureService;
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

  async createIdea(payload = {}, actor = null) {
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

    return this.ideaRepo.create({
      title,
      description,
      categoryId,
      authorId: actorId,
      departmentId: extractDepartmentId(staff),
      academicYearId: String(activeAcademicYear._id),
      isAnonymous,
    });
  }
}