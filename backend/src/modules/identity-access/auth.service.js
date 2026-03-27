import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { staffRepo } from "../organizational-directory/staff.repo.js";
import { departmentRepo } from "../organizational-directory/department.repo.js";
import { MailerService } from "../../shared/services/mailer.service.js";
import { AppError } from "../../shared/errors/app-error.js";

function toUserSummary(staff) {
  return {
    id: String(staff._id),
    email: staff.email,
    displayName: staff.displayName || staff.fullName || staff.name || staff.email,
    role: staff.role,
    departmentId: staff.departmentId ? String(staff.departmentId) : null,
    status: staff.status || "ACTIVE",
  };
}

export class AuthService {
  constructor({
    staffRepoAdapter = staffRepo,
    departmentRepoAdapter = departmentRepo,
    mailerService = new MailerService(),
  } = {}) {
    this.staffRepo = staffRepoAdapter;
    this.departmentRepo = departmentRepoAdapter;
    this.mailerService = mailerService;
  }

  issueAccessToken(staff) {
    const payload = {
      sub: String(staff._id),
      email: staff.email,
      role: staff.role,
      departmentId: staff.departmentId ? String(staff.departmentId) : null,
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

  async register({ email, password, displayName, departmentId = null }) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const plainPassword = String(password || "");
    const normalizedDisplayName = String(displayName || "").trim();

    if (!normalizedEmail || !plainPassword || !normalizedDisplayName) {
      throw AppError.badRequest("Thieu thong tin dang ky.", null, "VALIDATION_ERROR");
    }

    const existing = await this.staffRepo.findByEmail(normalizedEmail, { includePassword: false });
    if (existing) {
      throw AppError.conflict("Email da ton tai.", { email: normalizedEmail }, "STAFF_EMAIL_DUPLICATE");
    }

    if (departmentId) {
      const department = await this.departmentRepo.findById(departmentId);
      if (!department) {
        throw AppError.notFound("Khong tim thay department.", { departmentId }, "DEPARTMENT_NOT_FOUND");
      }
    }

    const passwordHash = await bcrypt.hash(plainPassword, 10);
    const created = await this.staffRepo.create({
      email: normalizedEmail,
      passwordHash,
      displayName: normalizedDisplayName,
      role: "STAFF",
      departmentId: departmentId || null,
      status: "ACTIVE",
    });
    const staff = await this.staffRepo.findById(created._id);
    const accessToken = this.issueAccessToken(staff);

    return {
      accessToken,
      tokenType: "Bearer",
      expiresIn: 3600,
      user: toUserSummary(staff),
    };
  }

  async requestPasswordReset(email) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail) {
      throw AppError.badRequest("Email la bat buoc.", { field: "email" }, "VALIDATION_ERROR");
    }

    const staff = await this.staffRepo.findByEmail(normalizedEmail, { includePassword: false });
    if (!staff) {
      return { accepted: true };
    }

    const plainToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(plainToken).digest("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await this.staffRepo.updateById(staff._id, {
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: expiresAt,
    });

    const resetUrlBase = process.env.PASSWORD_RESET_URL_BASE || "http://localhost:5173/reset-password";
    const resetUrl = `${resetUrlBase}?token=${plainToken}`;
    await this.mailerService.sendMail({
      to: staff.email,
      subject: "[UniIdeas] Password reset request",
      text: `Use this link to reset your password (valid for 15 minutes): ${resetUrl}`,
    });

    return { accepted: true };
  }

  async resetPassword(token, newPassword) {
    const plainToken = String(token || "").trim();
    const plainPassword = String(newPassword || "");
    if (!plainToken || !plainPassword) {
      throw AppError.badRequest("Token va mat khau moi la bat buoc.", null, "VALIDATION_ERROR");
    }

    const tokenHash = crypto.createHash("sha256").update(plainToken).digest("hex");
    const staff = await this.staffRepo.findByResetTokenHash(tokenHash);
    if (!staff || !staff.resetPasswordExpiresAt || new Date(staff.resetPasswordExpiresAt).getTime() < Date.now()) {
      throw AppError.badRequest("Token reset khong hop le hoac da het han.", null, "INVALID_RESET_TOKEN");
    }

    const passwordHash = await bcrypt.hash(plainPassword, 10);
    await this.staffRepo.updateById(staff._id, {
      passwordHash,
      resetPasswordTokenHash: null,
      resetPasswordExpiresAt: null,
    });

    return { updated: true };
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