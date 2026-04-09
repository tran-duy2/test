import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { staffRepo } from "../organizational-directory/staff.repo.js";
import { AppError } from "../../shared/errors/app-error.js";

function extractDepartmentInfo(staff) {
  if (!staff?.departmentId) {
    return { departmentId: null, departmentName: null };
  }

  if (typeof staff.departmentId === "object") {
    return {
      departmentId: String(staff.departmentId._id ?? staff.departmentId.id ?? ""),
      departmentName: staff.departmentId.name ?? null,
    };
  }

  return {
    departmentId: String(staff.departmentId),
    departmentName: null,
  };
}

function toUserSummary(staff) {
  const department = extractDepartmentInfo(staff);
  return {
    id: String(staff._id),
    email: staff.email,
    displayName: staff.displayName || staff.fullName || staff.name || staff.email,
    role: staff.role,
    departmentId: department.departmentId || null,
    departmentName: department.departmentName || null,
    status: staff.status || "ACTIVE",
  };
}

export class AuthService {
  constructor({ staffRepoAdapter = staffRepo } = {}) {
    this.staffRepo = staffRepoAdapter;
  }

  issueAccessToken(staff) {
    const department = extractDepartmentInfo(staff);
    const payload = {
      sub: String(staff._id),
      email: staff.email,
      role: staff.role,
      departmentId: department.departmentId || null,
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
  }

  async login(email, password) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const plainPassword = String(password || "");

    const staff = await this.staffRepo.findByEmail(normalizedEmail);

    if (!staff) {
      const err = new Error("INVALID_CREDENTIALS");
      err.status = 401;
      throw err;
    }

    if (staff.status && staff.status !== "ACTIVE") {
      const err = new Error("ACCOUNT_DISABLED");
      err.status = 403;
      throw err;
    }

    const ok = await bcrypt.compare(plainPassword, staff.passwordHash);
    if (!ok) {
      const err = new Error("INVALID_CREDENTIALS");
      err.status = 401;
      throw err;
    }

    const accessToken = this.issueAccessToken(staff);

    return {
      accessToken,
      tokenType: "Bearer",
      expiresIn: 3600,
      user: toUserSummary(staff),
    };
  }

  async getProfile(actorId) {
    const staff = await this.staffRepo.findById(actorId);
    if (!staff) {
      throw AppError.notFound("Khong tim thay staff.", { actorId }, "STAFF_NOT_FOUND");
    }

    return toUserSummary(staff);
  }

  async updateProfile(actorId, { displayName, currentPassword, newPassword }) {
    const staffWithPassword = await this.staffRepo.findById(actorId);
    if (!staffWithPassword) {
      throw AppError.notFound("Khong tim thay staff.", { actorId }, "STAFF_NOT_FOUND");
    }

    const patch = {};
    if (displayName !== undefined) {
      const normalizedDisplayName = String(displayName || "").trim();
      if (!normalizedDisplayName) {
        throw AppError.badRequest("displayName khong hop le.", { field: "displayName" }, "VALIDATION_ERROR");
      }
      patch.displayName = normalizedDisplayName;
    }

    if (newPassword !== undefined) {
      const loaded = await this.staffRepo.findByEmail(staffWithPassword.email);
      const isValidCurrent = await bcrypt.compare(String(currentPassword || ""), loaded.passwordHash);
      if (!isValidCurrent) {
        throw AppError.forbidden("Mat khau hien tai khong dung.", null, "AUTH_INVALID_CREDENTIALS");
      }
      patch.passwordHash = await bcrypt.hash(String(newPassword || ""), 10);
    }

    if (Object.keys(patch).length === 0) {
      throw AppError.badRequest("Khong co thong tin cap nhat.", null, "EMPTY_UPDATE_PAYLOAD");
    }

    const updated = await this.staffRepo.updateById(actorId, patch);
    return toUserSummary(updated);
  }
}
