import mongoose from "mongoose";

const SYSTEM_DISABLED_REASON = {
  NONE: "NONE",
  NO_COORDINATOR: "NO_COORDINATOR",
};

function normalizeDepartmentId(departmentId) {
  if (!departmentId || !mongoose.isValidObjectId(departmentId)) {
    return null;
  }

  return String(departmentId);
}

function uniqueDepartmentIds(departmentIds = []) {
  return [...new Set(departmentIds.map((id) => normalizeDepartmentId(id)).filter(Boolean))];
}

export class DepartmentStateService {
  constructor({ departmentRepo, staffRepo }) {
    this.departmentRepo = departmentRepo;
    this.staffRepo = staffRepo;
  }

  async recomputeDepartmentState(departmentId) {
    const normalizedDepartmentId = normalizeDepartmentId(departmentId);
    if (!normalizedDepartmentId) {
      return null;
    }

    const department = await this.departmentRepo.findById(normalizedDepartmentId);
    if (!department) {
      return null;
    }

    const coordinator = await this.staffRepo.findCoordinatorByDepartment(normalizedDepartmentId);
    const hasActiveCoordinator = Boolean(coordinator);
    const nextSystemDisabledReason = hasActiveCoordinator
      ? SYSTEM_DISABLED_REASON.NONE
      : SYSTEM_DISABLED_REASON.NO_COORDINATOR;
    const adminEnabled = department.adminEnabled !== false;
    const nextIsActive = Boolean(adminEnabled && hasActiveCoordinator);

    if (
      department.systemDisabledReason !== nextSystemDisabledReason ||
      department.isActive !== nextIsActive
    ) {
      return this.departmentRepo.updateById(normalizedDepartmentId, {
        $set: {
          systemDisabledReason: nextSystemDisabledReason,
          isActive: nextIsActive,
        },
      });
    }

    return department;
  }

  async recomputeDepartmentsState(departmentIds = []) {
    const ids = uniqueDepartmentIds(departmentIds);
    if (ids.length === 0) {
      return [];
    }

    return Promise.all(ids.map((id) => this.recomputeDepartmentState(id)));
  }
}

export { SYSTEM_DISABLED_REASON };
