import mongoose from "mongoose";
import { departmentRepo as defaultDepartmentRepo } from "./department.repo.js";
import { staffRepo as defaultStaffRepo } from "./staff.repo.js";
import { ideaRepo as defaultIdeaRepo } from "../ideas/idea.repo.fixed.js";
import { categoryRepo as defaultCategoryRepo } from "../taxonomy/category.repo.js";
import { AppError } from "../../shared/errors/app-error.js";
import {
  DepartmentStateService as DefaultDepartmentStateService,
  SYSTEM_DISABLED_REASON,
} from "./department-state.service.js";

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

function normalizeStaffId(value) {
  if (value === undefined || value === null || value === "") {
    throw AppError.badRequest("Truong staffId la bat buoc.", { field: "staffId" }, "VALIDATION_ERROR");
  }

  if (!mongoose.isValidObjectId(value)) {
    throw AppError.badRequest("Staff id khong hop le.", { staffId: value }, "INVALID_IDENTIFIER");
  }

  return String(value);
}

function normalizeOptionalStaffId(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return normalizeStaffId(value);
}

function toDuplicateCodeError(code) {
  return AppError.conflict(
    "Department code da ton tai.",
    { field: "code", value: code },
    "DEPARTMENT_CODE_DUPLICATE"
  );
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

export class DepartmentService {
  constructor({
    departmentRepo = defaultDepartmentRepo,
    staffRepo = defaultStaffRepo,
    ideaRepo = defaultIdeaRepo,
    categoryRepo = defaultCategoryRepo,
    departmentStateService = null,
  } = {}) {
    this.departmentRepo = departmentRepo;
    this.staffRepo = staffRepo;
    this.ideaRepo = ideaRepo;
    this.categoryRepo = categoryRepo;
    this.departmentStateService =
      departmentStateService ||
      new DefaultDepartmentStateService({
        departmentRepo: this.departmentRepo,
        staffRepo: this.staffRepo,
      });
  }

  resolveDepartmentDisabledReason(department) {
    const adminEnabled = department?.adminEnabled !== false;
    if (!adminEnabled) {
      return "MANUAL";
    }

    if (department?.systemDisabledReason === SYSTEM_DISABLED_REASON.NO_COORDINATOR) {
      return "NO_COORDINATOR";
    }

    return "NONE";
  }

  serializeDepartmentWithState(department, coordinator = null) {
    if (!department) {
      return null;
    }

    const base = typeof department.toJSON === "function" ? department.toJSON() : department;
    return {
      ...base,
      coordinator: coordinator ?? null,
      disabledReason: this.resolveDepartmentDisabledReason(base),
    };
  }

  async createDepartment(payload = {}) {
    const code = normalizeCode(payload.code, { required: true });
    const name = normalizeName(payload.name, { required: true });
    const description = normalizeDescription(payload.description, { required: false });
    const nextAdminEnabled =
      parseBooleanValue(payload.adminEnabled, "adminEnabled") ??
      parseBooleanValue(payload.isActive, "isActive") ??
      true;

    const existing = await this.departmentRepo.findByCode(code);
    if (existing) {
      throw toDuplicateCodeError(code);
    }

    const createPayload = {
      code,
      name,
      adminEnabled: nextAdminEnabled,
      systemDisabledReason: SYSTEM_DISABLED_REASON.NO_COORDINATOR,
      isActive: false,
    };
    if (description !== undefined && description !== null) {
      createPayload.description = description;
    }

    try {
      const createdDepartment = await this.departmentRepo.create(createPayload);
      return this.departmentStateService.recomputeDepartmentState(createdDepartment._id);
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
    const result = await this.departmentRepo.findAll({ page, limit, sort, q, isActive });
    const departmentIds = result.items.map((item) => String(item.id ?? item._id));
    const coordinators = await this.staffRepo.findActiveCoordinatorsByDepartmentIds(departmentIds);
    const coordinatorByDepartmentId = new Map();

    coordinators.forEach((coordinator) => {
      const departmentId = extractDepartmentId(coordinator);
      if (!departmentId || coordinatorByDepartmentId.has(departmentId)) {
        return;
      }
      coordinatorByDepartmentId.set(departmentId, {
        id: String(coordinator.id ?? coordinator._id),
        displayName: coordinator.displayName ?? coordinator.email ?? "Unknown",
        status: coordinator.status ?? "ACTIVE",
      });
    });

    return {
      ...result,
      items: result.items.map((item) => {
        const departmentId = String(item.id ?? item._id);
        return this.serializeDepartmentWithState(
          item,
          coordinatorByDepartmentId.get(departmentId) ?? null
        );
      }),
    };
  }

  async getDepartment(id) {
    ensureValidIdentifier(id);

    const department = await this.departmentRepo.findById(id);
    if (!department) {
      throw AppError.notFound("Khong tim thay department.", { id }, "DEPARTMENT_NOT_FOUND");
    }

    const coordinator = await this.staffRepo.findCoordinatorByDepartment(id);
    const coordinatorPayload = coordinator
      ? {
          id: String(coordinator.id ?? coordinator._id),
          displayName: coordinator.displayName ?? coordinator.email ?? "Unknown",
          status: coordinator.status ?? "ACTIVE",
        }
      : null;

    return this.serializeDepartmentWithState(department, coordinatorPayload);
  }

  async updateDepartment(id, patch = {}) {
    const existingDepartment = await this.getDepartment(id);
    const normalizedPatch = {};
    const unsetPatch = {};
    const nextCode = normalizeCode(patch.code, { required: false });
    const nextName = normalizeName(patch.name, { required: false });
    const nextDescription = normalizeDescription(patch.description, { required: false });
    const nextAdminEnabled =
      parseBooleanValue(patch.adminEnabled, "adminEnabled") ??
      parseBooleanValue(patch.isActive, "isActive");

    if (nextCode !== undefined) {
      if (nextCode !== existingDepartment.code) {
        const departmentWithSameCode = await this.departmentRepo.findByCode(nextCode);

        if (
          departmentWithSameCode &&
          String(departmentWithSameCode._id) !== String(existingDepartment.id ?? existingDepartment._id)
        ) {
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

    if (nextAdminEnabled !== undefined) {
      normalizedPatch.adminEnabled = nextAdminEnabled;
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

    return this.departmentStateService.recomputeDepartmentState(updatedDepartment._id);
  }

  async deactivateDepartment(id) {
    await this.getDepartment(id);

    const updatedDepartment = await this.departmentRepo.updateById(id, {
      $set: { adminEnabled: false },
    });

    if (!updatedDepartment) {
      throw AppError.notFound("Khong tim thay department.", { id }, "DEPARTMENT_NOT_FOUND");
    }

    return this.departmentStateService.recomputeDepartmentState(updatedDepartment._id);
  }

  async activateDepartment(id) {
    await this.getDepartment(id);

    const updatedDepartment = await this.departmentRepo.updateById(id, {
      $set: { adminEnabled: true },
    });

    if (!updatedDepartment) {
      throw AppError.notFound("Khong tim thay department.", { id }, "DEPARTMENT_NOT_FOUND");
    }

    return this.departmentStateService.recomputeDepartmentState(updatedDepartment._id);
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

  async assignCoordinator(departmentId, staffIdInput) {
    ensureValidIdentifier(departmentId);
    const staffId = normalizeOptionalStaffId(staffIdInput);

    const [department, currentCoordinator] = await Promise.all([
      this.departmentRepo.findById(departmentId),
      this.staffRepo.findCoordinatorByDepartment(departmentId),
    ]);

    if (!department) {
      throw AppError.notFound("Khong tim thay department.", { id: departmentId }, "DEPARTMENT_NOT_FOUND");
    }

    if (department.adminEnabled === false) {
      throw AppError.conflict(
        "Department dang bi vo hieu hoa boi admin.",
        { departmentId },
        "DEPARTMENT_ADMIN_DISABLED"
      );
    }

    if (!staffId) {
      if (!currentCoordinator) {
        await this.departmentStateService.recomputeDepartmentState(departmentId);
        return null;
      }

      const releasedCoordinator = await this.staffRepo.updateById(currentCoordinator._id, {
        departmentId: null,
      });

      await this.departmentStateService.recomputeDepartmentState(departmentId);
      return releasedCoordinator;
    }

    const staff = await this.staffRepo.findById(staffId);
    if (!staff) {
      throw AppError.notFound("Khong tim thay staff.", { id: staffId }, "STAFF_NOT_FOUND");
    }

    if (staff.role === "ADMIN") {
      throw AppError.badRequest(
        "Khong the gan tai khoan ADMIN thanh QA Coordinator.",
        { staffId },
        "ROLE_NOT_ASSIGNABLE"
      );
    }

    if (staff.role !== "QA_COORDINATOR" || staff.status !== "ACTIVE") {
      throw AppError.conflict(
        "Chi duoc gan staff QA_COORDINATOR dang ACTIVE.",
        { staffId },
        "INVALID_COORDINATOR_CANDIDATE"
      );
    }

    const selectedStaffDepartmentId = extractDepartmentId(staff);
    if (selectedStaffDepartmentId) {
      throw AppError.conflict(
        "Chi duoc chon QA Coordinator chua duoc phan cong department (coordinator pool).",
        { staffId, departmentId: selectedStaffDepartmentId },
        "COORDINATOR_ALREADY_ASSIGNED"
      );
    }

    const previousStaffDepartmentId = selectedStaffDepartmentId;
    const shouldUnassignCurrent = currentCoordinator && String(currentCoordinator._id) !== staffId;

    if (shouldUnassignCurrent) {
      await this.staffRepo.updateById(currentCoordinator._id, { departmentId: null });
    }

    try {
      const updatedStaff = await this.staffRepo.updateById(staffId, {
        role: "QA_COORDINATOR",
        departmentId,
        status: "ACTIVE",
      });

      if (!updatedStaff) {
        throw AppError.notFound("Khong tim thay staff.", { id: staffId }, "STAFF_NOT_FOUND");
      }

      await this.departmentStateService.recomputeDepartmentsState([
        departmentId,
        previousStaffDepartmentId,
      ]);
      return updatedStaff;
    } catch (error) {
      if (shouldUnassignCurrent) {
        try {
          await this.staffRepo.updateById(currentCoordinator._id, { departmentId });
        } catch {
          // best-effort rollback
        }
      }

      throw error;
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
