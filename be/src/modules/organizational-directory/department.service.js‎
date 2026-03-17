import mongoose from "mongoose";
import { departmentRepo as defaultDepartmentRepo } from "./department.repo.js";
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
  constructor({ departmentRepo = defaultDepartmentRepo } = {}) {
    this.departmentRepo = departmentRepo;
  }

  async createDepartment(payload = {}) {
    const code = normalizeCode(payload.code, { required: true });
    const name = normalizeName(payload.name, { required: true });
    const isActive = parseBooleanValue(payload.isActive, "isActive") ?? true;

    const existing = await this.departmentRepo.findByCode(code);
    if (existing) {
      throw toDuplicateCodeError(code);
    }

    try {
      return await this.departmentRepo.create({ code, name, isActive });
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
    await this.getDepartment(id);

    const normalizedPatch = {};
    const nextName = normalizeName(patch.name, { required: false });
    const nextIsActive = parseBooleanValue(patch.isActive, "isActive");

    if (nextName !== undefined) {
      normalizedPatch.name = nextName;
    }

    if (nextIsActive !== undefined) {
      normalizedPatch.isActive = nextIsActive;
    }

    if (Object.keys(normalizedPatch).length === 0) {
      throw AppError.badRequest("Khong co truong nao de cap nhat.", null, "EMPTY_UPDATE_PAYLOAD");
    }

    const updatedDepartment = await this.departmentRepo.updateById(id, normalizedPatch);

    if (!updatedDepartment) {
      throw AppError.notFound("Khong tim thay department.", { id }, "DEPARTMENT_NOT_FOUND");
    }

    return updatedDepartment;
  }
}