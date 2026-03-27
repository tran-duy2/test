import mongoose from "mongoose";
import { departmentRepo as defaultDepartmentRepo } from "./department.repo.js";
import { staffRepo as defaultStaffRepo } from "./staff.repo.js";
import { ideaRepo as defaultIdeaRepo } from "../ideas/idea.repo.fixed.js";
import { categoryRepo as defaultCategoryRepo } from "../taxonomy/category.repo.js";
import { AppError } from "../../shared/errors/app-error.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const ALLOWED_SORT_FIELDS = new Set(["code", "name", "createdAt", "updatedAt"]);

function parsePositiveInteger(value, fallback) {
  const numericValue = Number(value);

  if (!Number.isInteger(numericValue) || numericValue <= 0) {
    return fallback;
  }

  return numericValue;
}

function parseSort(sortInput) {
  if (!sortInput) {
    return { createdAt: -1 };
  }

  const sortText = String(sortInput).trim();
  const direction = sortText.startsWith("-") ? -1 : 1;
  const field = sortText.replace(/^-/, "");

  if (!ALLOWED_SORT_FIELDS.has(field)) {
    throw AppError.badRequest("Truong sort khong hop le.", { sort: sortInput }, "INVALID_SORT");
  }

  return { [field]: direction };
}

function parseBooleanValue(value, field) {
  if (value === undefined) {
    return undefined;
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

  throw AppError.badRequest(`Truong ${field} phai la boolean.`, { field }, "VALIDATION_ERROR");
}

function normalizeCode(value, { required } = {}) {
  if (value === undefined || value === null) {
    if (required) {
      throw AppError.badRequest("Truong code la bat buoc.", { field: "code" }, "VALIDATION_ERROR");
    }

    return undefined;
  }

  const normalized = String(value).replace(/\s+/g, " ").trim().toUpperCase();

  if (!normalized) {
    throw AppError.badRequest("Truong code khong duoc de trong.", { field: "code" }, "VALIDATION_ERROR");
  }

  return normalized;
}

function normalizeName(value, { required } = {}) {
  if (value === undefined || value === null) {
    if (required) {
      throw AppError.badRequest("Truong name la bat buoc.", { field: "name" }, "VALIDATION_ERROR");
    }

    return undefined;
  }

  const normalized = String(value).replace(/\s+/g, " ").trim();

  if (!normalized) {
    throw AppError.badRequest("Truong name khong duoc de trong.", { field: "name" }, "VALIDATION_ERROR");
  }

  return normalized;
}

function normalizeDescription(value, { required = false } = {}) {
  if (value === undefined) {
    if (required) {
      throw AppError.badRequest(
        "Truong description la bat buoc.",
        { field: "description" },
        "VALIDATION_ERROR"
      );
    }

    return undefined;
  }

  if (value === null) {
    if (required) {
      throw AppError.badRequest(
        "Truong description khong duoc de trong.",
        { field: "description" },
        "VALIDATION_ERROR"
      );
    }

    return null;
  }

  const normalized = String(value).replace(/\s+/g, " ").trim();

  if (!normalized) {
    if (required) {
      throw AppError.badRequest(
        "Truong description khong duoc de trong.",
        { field: "description" },
        "VALIDATION_ERROR"
      );
    }

    return null;
  }

  return normalized;
}

function ensureValidIdentifier(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw AppError.badRequest("Department id khong hop le.", { id }, "INVALID_IDENTIFIER");
  }
}

function toDuplicateCodeError(code) {
  return AppError.conflict(
    "Department code da ton tai.",
    { field: "code", value: code },
    "DEPARTMENT_CODE_DUPLICATE"
  );
}

export class DepartmentService {
  constructor({
    departmentRepo = defaultDepartmentRepo,
    staffRepo = defaultStaffRepo,
    ideaRepo = defaultIdeaRepo,
    categoryRepo = defaultCategoryRepo,
  } = {}) {
    this.departmentRepo = departmentRepo;
    this.staffRepo = staffRepo;
    this.ideaRepo = ideaRepo;
    this.categoryRepo = categoryRepo;
  }

  async createDepartment(payload = {}) {
    const code = normalizeCode(payload.code, { required: true });
    const name = normalizeName(payload.name, { required: true });
    const description = normalizeDescription(payload.description, { required: false });
    const isActive = parseBooleanValue(payload.isActive, "isActive") ?? true;

    const existing = await this.departmentRepo.findByCode(code);
    if (existing) {
      throw toDuplicateCodeError(code);
    }

    const createPayload = { code, name, isActive };
    if (description !== undefined && description !== null) {
      createPayload.description = description;
    }

    try {
      return await this.departmentRepo.create(createPayload);
    } catch (err) {
      if (err?.code === 11000 && err?.keyPattern?.code) {
        throw toDuplicateCodeError(code);
      }

      throw err;
    }
  }

  async listDepartments(query = {}) {
    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const limit = Math.min(parsePositiveInteger(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
    const sort = parseSort(query.sort);
    const q = String(query.q || "").trim() || undefined;
    const isActive = parseBooleanValue(query.isActive, "isActive");

    return this.departmentRepo.findAll({ page, limit, sort, q, isActive });
  }

  async getDepartment(id) {
    ensureValidIdentifier(id);

    const department = await this.departmentRepo.findById(id);
    if (!department) {
      throw AppError.notFound("Khong tim thay department.", { id }, "DEPARTMENT_NOT_FOUND");
    }

    return department;
  }

  async updateDepartment(id, patch = {}) {
    const existingDepartment = await this.getDepartment(id);
    const normalizedPatch = {};
    const unsetPatch = {};
    const nextCode = normalizeCode(patch.code, { required: false });
      const nextName = normalizeName(patch.name, { required: false });
      const nextDescription = normalizeDescription(patch.description, { required: false });
    const nextIsActive = parseBooleanValue(patch.isActive, "isActive");

    if (nextCode !== undefined) {
      if (nextCode !== existingDepartment.code) {
        const departmentWithSameCode = await this.departmentRepo.findByCode(nextCode);

        if (departmentWithSameCode && String(departmentWithSameCode._id) !== String(existingDepartment._id)) {
          throw toDuplicateCodeError(nextCode);
        }
      }

      normalizedPatch.code = nextCode;
    }

    if (nextName !== undefined) {
      normalizedPatch.name = nextName;
    }

    if (nextDescription !== undefined) {
      if (nextDescription === null) {
        unsetPatch.description = 1;
      } else {
        normalizedPatch.description = nextDescription;
      }
    }

    if (nextIsActive !== undefined) {
      normalizedPatch.isActive = nextIsActive;
    }

    if (Object.keys(normalizedPatch).length === 0 && Object.keys(unsetPatch).length === 0) {
      throw AppError.badRequest("Khong co truong nao de cap nhat.", null, "EMPTY_UPDATE_PAYLOAD");
    }

    const updatePayload = {};
    if (Object.keys(normalizedPatch).length > 0) {
      updatePayload.$set = normalizedPatch;
    }
    if (Object.keys(unsetPatch).length > 0) {
      updatePayload.$unset = unsetPatch;
    }

    let updatedDepartment;
    try {
      updatedDepartment = await this.departmentRepo.updateById(id, updatePayload);
    } catch (err) {
      if (err?.code === 11000 && err?.keyPattern?.code) {
        throw toDuplicateCodeError(nextCode ?? existingDepartment.code);
      }

      throw err;
    }

    if (!updatedDepartment) {
      throw AppError.notFound("Khong tim thay department.", { id }, "DEPARTMENT_NOT_FOUND");
    }

    return updatedDepartment;
  }

  async deactivateDepartment(id) {
    await this.getDepartment(id);

    const updatedDepartment = await this.departmentRepo.updateById(id, { isActive: false });

    if (!updatedDepartment) {
      throw AppError.notFound("Khong tim thay department.", { id }, "DEPARTMENT_NOT_FOUND");
    }

    return updatedDepartment;
  }

  async deleteDepartment(id) {
    await this.getDepartment(id);

    const departmentInUse = await this.staffRepo.existsByDepartmentId(id);

    if (departmentInUse) {
      throw AppError.conflict(
        "Department dang duoc su dung boi staff.",
        { departmentId: id },
        "DEPARTMENT_IN_USE"
      );
    }

    const deletedDepartment = await this.departmentRepo.deleteById(id);

    if (!deletedDepartment) {
      throw new AppError("Khong the xoa department.", 500, "INTERNAL_ERROR");
    }
  }

  async getIdeaStatistics(query = {}) {
    const rows = await this.ideaRepo.countByDepartment({ academicYearId: query.academicYearId });
    const departments = await this.departmentRepo.findAll({
      page: 1,
      limit: MAX_LIMIT,
      sort: { name: 1 },
    });

    const countByDepartmentId = new Map(
      rows.map((row) => [String(row?._id ?? ""), Number(row?.ideasCount ?? 0)])
    );

    return departments.items.map((department) => ({
      departmentId: String(department.id ?? department._id),
      departmentCode: department.code,
      departmentName: department.name,
      ideasCount: countByDepartmentId.get(String(department.id ?? department._id)) ?? 0,
    }));
  }

  async getCategoryIdeaStatistics(query = {}) {
    const rows = await this.ideaRepo.countByCategory({ academicYearId: query.academicYearId });
    const categories = await this.categoryRepo.findAll({
      page: 1,
      limit: MAX_LIMIT,
      sort: { name: 1 },
    });

    const countByCategoryId = new Map(rows.map((row) => [String(row?._id ?? ""), Number(row?.ideasCount ?? 0)]));

    return categories.items.map((category) => ({
      categoryId: String(category.id ?? category._id),
      categoryName: category.name,
      ideasCount: countByCategoryId.get(String(category.id ?? category._id)) ?? 0,
    }));
  }

  async getTopIdeas(query = {}) {
    const limit = Math.min(parsePositiveInteger(query.limit, 5), 20);
    const popular = await this.ideaRepo.findMostPopular({
      academicYearId: query.academicYearId,
      page: 1,
      limit,
    });

    return popular.items.map((idea) => ({
      id: String(idea.id ?? idea._id),
      title: idea.title,
      score: Number(idea.score ?? 0),
      upVotesCount: Number(idea.upCount ?? 0),
      downVotesCount: Number(idea.downCount ?? 0),
      viewCount: Number(idea.viewCount ?? 0),
      authorName: idea.authorId?.displayName ?? null,
      departmentName: idea.departmentId?.name ?? null,
      createdAt: idea.createdAt ?? null,
    }));
  }

  async getActivityChart(query = {}) {
    const days = Math.min(parsePositiveInteger(query.days, 14), 90);
    const rows = await this.ideaRepo.countByDay({ days, academicYearId: query.academicYearId });

    const countByDate = new Map(rows.map((row) => [String(row?._id ?? ""), Number(row?.ideasCount ?? 0)]));
    const points = [];
    for (let index = days - 1; index >= 0; index -= 1) {
      const date = new Date(Date.now() - index * 24 * 60 * 60 * 1000);
      const dateKey = date.toISOString().slice(0, 10);
      points.push({
        date: dateKey,
        ideasCount: countByDate.get(dateKey) ?? 0,
      });
    }
    return points;
  }

  async getUserContributions(query = {}) {
    const limit = Math.min(parsePositiveInteger(query.limit, 10), 50);
    const rows = await this.ideaRepo.countByAuthor({ academicYearId: query.academicYearId });
    const sorted = rows
      .map((row) => ({ authorId: String(row?._id ?? ""), ideasCount: Number(row?.ideasCount ?? 0) }))
      .filter((item) => mongoose.isValidObjectId(item.authorId))
      .sort((a, b) => b.ideasCount - a.ideasCount)
      .slice(0, limit);

    const users = await Promise.all(sorted.map((item) => this.staffRepo.findById(item.authorId)));
    return sorted.map((item, idx) => ({
      userId: item.authorId,
      displayName: users[idx]?.displayName ?? users[idx]?.email ?? "Unknown",
      email: users[idx]?.email ?? null,
      role: users[idx]?.role ?? null,
      departmentName: users[idx]?.departmentId?.name ?? null,
      ideasCount: item.ideasCount,
    }));
  }
}