import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { staffRepo } from "../organizational-directory/staff.repo.js";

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
  async login(email, password) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const plainPassword = String(password || "");

    const staff = await staffRepo.findByEmail(normalizedEmail);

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

    const payload = {
      sub: String(staff._id),
      email: staff.email,
      role: staff.role,
      departmentId: staff.departmentId ? String(staff.departmentId) : null,
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    return {
      accessToken,
      tokenType: "Bearer",
      expiresIn: 3600,
      user: toUserSummary(staff),
    };
  }
}