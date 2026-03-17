import mongoose from "mongoose";
import { academicYearRepo as defaultAcademicYearRepo } from "./academic-year.repo.js";
import { AppError } from "../../shared/errors/app-error.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const ALLOWED_SORT_FIELDS = new Set(["name", "startDate", "closureDate", "finalClosureDate", "createdAt", "updatedAt"]);

function parseRequiredDate(value, field) {
  if (value === undefined || value === null || value === "") {
    throw AppError.badRequest(`Truong ${field} la bat buoc.`, { field }, "VALIDATION_ERROR");
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    throw AppError.badRequest(`Truong ${field} khong phai ngay hop le.`, { field }, "VALIDATION_ERROR");
  }

  return parsedDate;
}

function parseOptionalDate(value, field) {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    throw AppError.badRequest(`Truong ${field} khong phai ngay hop le.`, { field }, "VALIDATION_ERROR");
  }

  return parsedDate;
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

function normalizeName(value, { required } = {}) {
  if (value === undefined) {
    if (required) {
      throw AppError.badRequest("Truong name la bat buoc.", { field: "name" }, "VALIDATION_ERROR");
    }

    return undefined;
  }

  const normalized = String(value).trim();
  if (!normalized) {
    throw AppError.badRequest("Truong name khong duoc de trong.", { field: "name" }, "VALIDATION_ERROR");
  }

  return normalized;
}

function validateDateWindow({ startDate, closureDate, finalClosureDate }) {
  if (closureDate.getTime() >= finalClosureDate.getTime()) {
    throw AppError.badRequest(
      "Closure date phai som hon final closure date.",
      { closureDate, finalClosureDate },
      "INVALID_CLOSURE_WINDOW"
    );
  }

  if (startDate && startDate.getTime() > closureDate.getTime()) {
    throw AppError.badRequest(
      "Start date phai som hon hoac bang closure date.",
      { startDate, closureDate },
      "INVALID_START_DATE"
    );
  }
}

function normalizeCreatePayload(payload = {}) {
  return {
    name: normalizeName(payload.name, { required: true }),
    startDate: parseOptionalDate(payload.startDate, "startDate") ?? null,
    closureDate: parseRequiredDate(payload.closureDate, "closureDate"),
    finalClosureDate: parseRequiredDate(payload.finalClosureDate, "finalClosureDate"),
    isActive: parseBooleanValue(payload.isActive, "isActive") ?? false,
  };
}

function normalizeUpdatePayload(patch = {}) {
  const normalized = {};

  const nextName = normalizeName(patch.name, { required: false });
  if (nextName !== undefined) {
    normalized.name = nextName;
  }

  const nextStartDate = parseOptionalDate(patch.startDate, "startDate");
  if (nextStartDate !== undefined) {
    normalized.startDate = nextStartDate;
  }

  const nextClosureDate = parseOptionalDate(patch.closureDate, "closureDate");
  if (nextClosureDate !== undefined) {
    if (nextClosureDate === null) {
      throw AppError.badRequest("Truong closureDate la bat buoc.", { field: "closureDate" }, "VALIDATION_ERROR");
    }

    normalized.closureDate = nextClosureDate;
  }

  const nextFinalClosureDate = parseOptionalDate(patch.finalClosureDate, "finalClosureDate");
  if (nextFinalClosureDate !== undefined) {
    if (nextFinalClosureDate === null) {
      throw AppError.badRequest(
        "Truong finalClosureDate la bat buoc.",
        { field: "finalClosureDate" },
        "VALIDATION_ERROR"
      );
    }

    normalized.finalClosureDate = nextFinalClosureDate;
  }

  const nextIsActive = parseBooleanValue(patch.isActive, "isActive");
  if (nextIsActive !== undefined) {
    normalized.isActive = nextIsActive;
  }

  return normalized;
}

function ensureValidIdentifier(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw AppError.badRequest("Academic year id khong hop le.", { id }, "INVALID_IDENTIFIER");
  }
}

async function ensureUniqueName(repo, name, excludedId = null) {
  const existing = await repo.findByName(name);

  if (!existing) {
    return;
  }

  if (excludedId && String(existing._id) === String(excludedId)) {
    return;
  }

  throw AppError.conflict("Academic year name da ton tai.", { field: "name", value: name }, "ACADEMIC_YEAR_NAME_EXISTS");
}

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

export class AcademicYearService {
  constructor({ academicYearRepo = defaultAcademicYearRepo } = {}) {
    this.academicYearRepo = academicYearRepo;
  }

  async createAcademicYear(payload) {
    const normalized = normalizeCreatePayload(payload);
    validateDateWindow(normalized);
    await ensureUniqueName(this.academicYearRepo, normalized.name);

    if (normalized.isActive) {
      await this.academicYearRepo.clearActiveYears();
    }

    return this.academicYearRepo.create(normalized);
  }

  async listAcademicYears(query = {}) {
    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const limit = Math.min(parsePositiveInteger(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
    const sort = parseSort(query.sort);

    return this.academicYearRepo.findAll({ page, limit, sort });
  }

  async getAcademicYear(id) {
    ensureValidIdentifier(id);
    const academicYear = await this.academicYearRepo.findById(id);

    if (!academicYear) {
      throw AppError.notFound("Khong tim thay academic year.", { id }, "ACADEMIC_YEAR_NOT_FOUND");
    }

    return academicYear;
  }

  async getActiveAcademicYear() {
    return this.academicYearRepo.findActiveYear();
  }

  async updateAcademicYear(id, patch) {
    const existing = await this.getAcademicYear(id);
    const normalizedPatch = normalizeUpdatePayload(patch);

    if (Object.keys(normalizedPatch).length === 0) {
      throw AppError.badRequest("Khong co truong nao de cap nhat.", null, "EMPTY_UPDATE_PAYLOAD");
    }

    const candidate = {
      name: normalizedPatch.name ?? existing.name,
      startDate:
        normalizedPatch.startDate !== undefined ? normalizedPatch.startDate : existing.startDate ?? null,
      closureDate: normalizedPatch.closureDate ?? existing.closureDate,
      finalClosureDate: normalizedPatch.finalClosureDate ?? existing.finalClosureDate,
    };

    validateDateWindow(candidate);

    if (normalizedPatch.name !== undefined) {
      await ensureUniqueName(this.academicYearRepo, normalizedPatch.name, existing._id);
    }

    if (normalizedPatch.isActive === true) {
      await this.academicYearRepo.clearActiveYears(existing._id);
    }

    const updatedAcademicYear = await this.academicYearRepo.updateById(id, normalizedPatch);

    if (!updatedAcademicYear) {
      throw AppError.notFound("Khong tim thay academic year.", { id }, "ACADEMIC_YEAR_NOT_FOUND");
    }

    return updatedAcademicYear;
  }

  async setActiveAcademicYear(id) {
    const academicYear = await this.getAcademicYear(id);

    await this.academicYearRepo.clearActiveYears(academicYear._id);

    const updatedAcademicYear = await this.academicYearRepo.updateById(academicYear._id, { isActive: true });

    if (!updatedAcademicYear) {
      throw AppError.notFound("Khong tim thay academic year.", { id }, "ACADEMIC_YEAR_NOT_FOUND");
    }

    return updatedAcademicYear;
  }
}