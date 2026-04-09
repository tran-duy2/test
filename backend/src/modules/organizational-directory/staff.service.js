import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { staffRepo as defaultStaffRepo } from "./staff.repo.js";
import { departmentRepo as defaultDepartmentRepo } from "./department.repo.js";
import { AppError } from "../../shared/errors/app-error.js";
import { DepartmentStateService as DefaultDepartmentStateService } from "./department-state.service.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const PASSWORD_SALT_ROUNDS = 10;
const ALLOWED_SORT_FIELDS = new Set(["email", "displayName", "role", "status", "createdAt", "updatedAt"]);
const ALLOWED_ROLES = new Set(["ADMIN", "QA_MANAGER", "QA_COORDINATOR", "STAFF"]);
const ALLOWED_STATUSES = new Set(["ACTIVE", "DISABLED"]);
const CREATABLE_ROLES = new Set(["QA_MANAGER", "QA_COORDINATOR", "STAFF"]);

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

function normalizeEmail(value, { required } = {}) {
  if (value === undefined || value === null) {
    if (required) {
      throw AppError.badRequest("Truong email la bat buoc.", { field: "email" }, "VALIDATION_ERROR");
    }

    return undefined;
  }

  const normalized = String(value).trim().toLowerCase();

  if (!normalized) {
    throw AppError.badRequest("Truong email khong duoc de trong.", { field: "email" }, "VALIDATION_ERROR");
  }

  return normalized;
}

function normalizePassword(value, { required } = {}) {
  if (value === undefined || value === null) {
    if (required) {
      throw AppError.badRequest("Truong password la bat buoc.", { field: "password" }, "VALIDATION_ERROR");
    }

    return undefined;
  }

  const normalized = String(value);

  if (!normalized) {
    throw AppError.badRequest("Truong password khong duoc de trong.", { field: "password" }, "VALIDATION_ERROR");
  }

  return normalized;
}

function normalizeDisplayName(value, { required } = {}) {
  if (value === undefined || value === null) {
    if (required) {
      throw AppError.badRequest(
        "Truong displayName la bat buoc.",
        { field: "displayName" },
        "VALIDATION_ERROR"
      );
    }

    return undefined;
  }

  const normalized = String(value).replace(/\s+/g, " ").trim();

  if (!normalized) {
    throw AppError.badRequest(
      "Truong displayName khong duoc de trong.",
      { field: "displayName" },
      "VALIDATION_ERROR"
    );
  }

  return normalized;
}

function normalizeRole(value, { required = false, defaultValue } = {}) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw AppError.badRequest("Truong role la bat buoc.", { field: "role" }, "VALIDATION_ERROR");
    }

    return defaultValue;
  }

  const normalized = String(value).trim().toUpperCase();

  if (!ALLOWED_ROLES.has(normalized)) {
    throw AppError.badRequest("Truong role khong hop le.", { field: "role", value }, "VALIDATION_ERROR");
  }

  return normalized;
}

function ensureRoleCanBeProvisioned(role) {
  if (!CREATABLE_ROLES.has(role)) {
    throw AppError.badRequest(
      "Khong duoc tao hoac gan role ADMIN qua chuc nang nay.",
      { field: "role", value: role },
      "ROLE_NOT_ASSIGNABLE"
    );
  }
}

function normalizeStatus(value, { required = false, defaultValue } = {}) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw AppError.badRequest("Truong status la bat buoc.", { field: "status" }, "VALIDATION_ERROR");
    }

    return defaultValue;
  }

  const normalized = String(value).trim().toUpperCase();

  if (!ALLOWED_STATUSES.has(normalized)) {
    throw AppError.badRequest("Truong status khong hop le.", { field: "status", value }, "VALIDATION_ERROR");
  }

  return normalized;
}

function normalizeDepartmentId(value) {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  if (!mongoose.isValidObjectId(value)) {
    throw AppError.badRequest(
      "Truong departmentId khong hop le.",
      { field: "departmentId", value },
      "INVALID_IDENTIFIER"
    );
  }

  return value;
}

function normalizeDepartmentCode(value) {
  if (value === undefined || value === null) {
    return undefined;
  }

  const normalized = String(value).trim().toUpperCase();
  if (!normalized) {
    return null;
  }

  return normalized;
}

function ensureValidIdentifier(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw AppError.badRequest("Staff id khong hop le.", { id }, "INVALID_IDENTIFIER");
  }
}

function toDuplicateEmailError(email) {
  return AppError.conflict(
    "Email staff da ton tai.",
    { field: "email", value: email },
    "STAFF_EMAIL_DUPLICATE"
  );
}

function shouldEnforceCoordinatorRule(role, status) {
  return role === "QA_COORDINATOR" && status === "ACTIVE";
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

export class StaffService {
  constructor({
    staffRepo = defaultStaffRepo,
    departmentRepo = defaultDepartmentRepo,
    departmentStateService = null,
  } = {}) {
    this.staffRepo = staffRepo;
    this.departmentRepo = departmentRepo;
    this.departmentStateService =
      departmentStateService ||
      new DefaultDepartmentStateService({
        departmentRepo: this.departmentRepo,
        staffRepo: this.staffRepo,
      });
  }

  async ensureDepartmentOperational(departmentId) {
    if (!departmentId) {
      return null;
    }

    const department = await this.departmentRepo.findById(departmentId);
    if (!department) {
      throw AppError.notFound(
        "Khong tim thay department.",
        { departmentId },
        "DEPARTMENT_NOT_FOUND"
      );
    }

    if (department.isActive === false) {
      throw AppError.conflict(
        "Department da ngung hoat dong.",
        { departmentId },
        "DEPARTMENT_INACTIVE"
      );
    }

    return department;
  }

  async ensureDepartmentAssignable(departmentId) {
    if (!departmentId) {
      return null;
    }

    const department = await this.departmentRepo.findById(departmentId);
    if (!department) {
      throw AppError.notFound(
        "Khong tim thay department.",
        { departmentId },
        "DEPARTMENT_NOT_FOUND"
      );
    }

    if (department.adminEnabled === false) {
      throw AppError.conflict(
        "Department dang bi vo hieu hoa boi admin.",
        { departmentId },
        "DEPARTMENT_ADMIN_DISABLED"
      );
    }

    return department;
  }

  async ensureCoordinatorAvailability(departmentId, excludedId = null) {
    const existingCoordinator = await this.staffRepo.findCoordinatorByDepartment(departmentId, excludedId);

    if (existingCoordinator) {
      throw AppError.conflict(
        "Department da co QA Coordinator dang hoat dong.",
        { departmentId, existingStaffId: String(existingCoordinator._id) },
        "DEPARTMENT_COORDINATOR_EXISTS"
      );
    }
  }

  async resolveImportDepartmentId(rawItem = {}) {
    const normalizedDepartmentCode = normalizeDepartmentCode(rawItem?.departmentCode);

    if (normalizedDepartmentCode !== undefined) {
      if (normalizedDepartmentCode === null) {
        return null;
      }

      const department = await this.departmentRepo.findByCode(normalizedDepartmentCode);

      if (!department) {
        throw AppError.notFound(
          "Khong tim thay department theo code.",
          { departmentCode: normalizedDepartmentCode },
          "DEPARTMENT_NOT_FOUND"
        );
      }

      return String(department._id);
    }

    return normalizeDepartmentId(rawItem?.departmentId) ?? null;
  }

  async createStaff(payload = {}) {
    const email = normalizeEmail(payload.email, { required: true });
    const password = normalizePassword(payload.password, { required: true });
    const displayName = normalizeDisplayName(payload.displayName, { required: true });
    const role = normalizeRole(payload.role, { defaultValue: "STAFF" });
    const status = normalizeStatus(payload.status, { defaultValue: "ACTIVE" });
    const departmentId = normalizeDepartmentId(payload.departmentId) ?? null;
    ensureRoleCanBeProvisioned(role);

    const existing = await this.staffRepo.findByEmail(email, { includePassword: false });
    if (existing) {
      throw toDuplicateEmailError(email);
    }

    if (shouldEnforceCoordinatorRule(role, status) && departmentId) {
      await this.ensureDepartmentAssignable(departmentId);
    } else {
      await this.ensureDepartmentOperational(departmentId);
    }

    if (shouldEnforceCoordinatorRule(role, status) && departmentId) {
      await this.ensureCoordinatorAvailability(departmentId);
    }

    const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);

    try {
      const createdStaff = await this.staffRepo.create({
        email,
        passwordHash,
        displayName,
        role,
        departmentId,
        status,
      });

      const hydratedStaff = await this.staffRepo.findById(createdStaff._id);
      if (shouldEnforceCoordinatorRule(role, status) && departmentId) {
        await this.departmentStateService.recomputeDepartmentState(departmentId);
      }
      return hydratedStaff;
    } catch (err) {
      if (err?.code === 11000 && err?.keyPattern?.email) {
        throw toDuplicateEmailError(email);
      }

      throw err;
    }
  }

  async listStaff(query = {}) {
    const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
    const limit = Math.min(parsePositiveInteger(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
    const sort = parseSort(query.sort);
    const q = String(query.q || "").trim() || undefined;
    const departmentId = normalizeDepartmentId(query.departmentId);
    const role = query.role ? normalizeRole(query.role, { required: true }) : undefined;
    const status = query.status ? normalizeStatus(query.status, { required: true }) : undefined;

    return this.staffRepo.findAll({
      page,
      limit,
      sort,
      q,
      departmentId,
      role,
      status,
    });
  }

  async getStaffDetail(id) {
    ensureValidIdentifier(id);

    const staff = await this.staffRepo.findById(id);
    if (!staff) {
      throw AppError.notFound("Khong tim thay staff.", { id }, "STAFF_NOT_FOUND");
    }

    return staff;
  }

  async updateStaff(id, patch = {}) {
    const existing = await this.getStaffDetail(id);
    const normalizedPatch = {};

    const nextDisplayName = normalizeDisplayName(patch.displayName, { required: false });
    const nextRole = normalizeRole(patch.role, { required: false, defaultValue: undefined });
    const nextStatus = normalizeStatus(patch.status, { required: false, defaultValue: undefined });
    const nextDepartmentId = normalizeDepartmentId(patch.departmentId);

    if (nextDisplayName !== undefined) {
      normalizedPatch.displayName = nextDisplayName;
    }

    if (nextRole !== undefined) {
      ensureRoleCanBeProvisioned(nextRole);
      normalizedPatch.role = nextRole;
    }

    if (nextStatus !== undefined) {
      normalizedPatch.status = nextStatus;
    }

    if (nextDepartmentId !== undefined) {
      normalizedPatch.departmentId = nextDepartmentId;
    }

    if (Object.keys(normalizedPatch).length === 0) {
      throw AppError.badRequest("Khong co truong nao de cap nhat.", null, "EMPTY_UPDATE_PAYLOAD");
    }

    const effectiveRole = normalizedPatch.role ?? existing.role;
    const effectiveStatus = normalizedPatch.status ?? existing.status;
    const effectiveDepartmentId =
      normalizedPatch.departmentId !== undefined
        ? normalizedPatch.departmentId
        : extractDepartmentId(existing);

    if (shouldEnforceCoordinatorRule(effectiveRole, effectiveStatus) && effectiveDepartmentId) {
      await this.ensureDepartmentAssignable(effectiveDepartmentId);
    } else {
      await this.ensureDepartmentOperational(effectiveDepartmentId);
    }

    if (shouldEnforceCoordinatorRule(effectiveRole, effectiveStatus) && effectiveDepartmentId) {
      await this.ensureCoordinatorAvailability(effectiveDepartmentId, existing._id);
    }

    const updatedStaff = await this.staffRepo.updateById(id, normalizedPatch);

    if (!updatedStaff) {
      throw AppError.notFound("Khong tim thay staff.", { id }, "STAFF_NOT_FOUND");
    }

    await this.departmentStateService.recomputeDepartmentsState([
      extractDepartmentId(existing),
      effectiveDepartmentId,
    ]);

    return updatedStaff;
  }

  async setStaffStatus(id, status) {
    const normalizedStatus = normalizeStatus(status, { required: true });
    return this.updateStaff(id, { status: normalizedStatus });
  }

  async importStaff(items = []) {
    if (!Array.isArray(items) || items.length === 0) {
      throw AppError.badRequest("Danh sach staff import rong.", null, "VALIDATION_ERROR");
    }

    const results = {
      created: 0,
      skipped: 0,
      errors: [],
    };
    const affectedDepartmentIds = new Set();

    for (const rawItem of items) {
      try {
        const email = normalizeEmail(rawItem?.email, { required: true });
        const departmentId = await this.resolveImportDepartmentId(rawItem);
        const existing = await this.staffRepo.findByEmail(email, { includePassword: false });
        if (existing) {
          results.skipped += 1;
          continue;
        }

        await this.createStaff({
          email,
          password: rawItem?.password || "Temp@123456",
          displayName: rawItem?.displayName || email.split("@")[0],
          role: rawItem?.role || "STAFF",
          departmentId,
          status: rawItem?.status || "ACTIVE",
        });
        if (departmentId) {
          affectedDepartmentIds.add(String(departmentId));
        }
        results.created += 1;
      } catch (error) {
        results.errors.push({
          email: rawItem?.email ?? null,
          message: error?.message || "Import failed",
        });
      }
    }

    if (affectedDepartmentIds.size > 0) {
      await this.departmentStateService.recomputeDepartmentsState(Array.from(affectedDepartmentIds));
    }

    return results;
  }
}
