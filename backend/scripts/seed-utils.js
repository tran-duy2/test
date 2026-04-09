try {
  await import("dotenv/config");
} catch {
  // Continue when dotenv is unavailable; direct env injection still works.
}

import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Department from "../src/modules/organizational-directory/department.schema.js";
import Staff from "../src/modules/organizational-directory/staff.schema.js";
import Category from "../src/modules/taxonomy/category.schema.js";
import AcademicYear from "../src/modules/governance/academic-year.schema.js";
import SystemConfig from "../src/modules/system-config/system-config.schema.js";
import TermsConsent from "../src/modules/terms-consent/terms-consent.schema.js";
import Idea from "../src/modules/ideas/idea.schema.js";
import Comment from "../src/modules/ideas/comment.schema.js";
import IdeaVote from "../src/modules/ideas/vote.schema.js";
import IdeaView from "../src/modules/ideas/view.schema.js";
import IdeaAttachment from "../src/modules/ideas/attachment.schema.js";
import Notification from "../src/modules/notifications/notification.schema.js";
import Report from "../src/modules/moderation/report.schema.js";

const HASH_ROUNDS = 10;
const CATEGORY_DESCRIPTION_MAX_LENGTH = 200;
const SYSTEM_DISABLED_REASON = {
  NONE: "NONE",
  NO_COORDINATOR: "NO_COORDINATOR",
};
const backendRootDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const passwordHashCache = new Map();

function normalizeRequiredEnv(value, fieldName, errorMessage) {
  const normalizedValue = String(value ?? "").trim();
  if (!normalizedValue) {
    throw new Error(`${errorMessage} (${fieldName})`);
  }
  return normalizedValue;
}

function normalizeNullableText(value) {
  if (value === undefined || value === null) {
    return null;
  }
  const normalized = String(value).replace(/\s+/g, " ").trim();
  return normalized || null;
}

function normalizeCategoryDescription(value) {
  const normalized = normalizeNullableText(value);
  if (!normalized) {
    return null;
  }
  return normalized.slice(0, CATEGORY_DESCRIPTION_MAX_LENGTH);
}

function normalizeRole(value) {
  return String(value ?? "STAFF").trim().toUpperCase();
}

function normalizeStatus(value) {
  return String(value ?? "ACTIVE").trim().toUpperCase();
}

function normalizeCode(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim().toUpperCase();
}

function normalizeName(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function normalizeEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizeDepartmentId(departmentId) {
  if (!departmentId || !mongoose.isValidObjectId(departmentId)) {
    return null;
  }
  return String(departmentId);
}

function getSeedPassword({ required = false } = {}) {
  const raw = process.env.SEED_PASSWORD ?? process.env.SEED_DEFAULT_PASSWORD ?? "";
  const normalized = String(raw ?? "").trim();
  if (!normalized && required) {
    throw new Error("Missing seed password. Set SEED_PASSWORD (or legacy SEED_DEFAULT_PASSWORD).");
  }
  return normalized || "admin";
}

async function getPasswordHash(password) {
  const normalizedPassword = String(password ?? "");
  if (!passwordHashCache.has(normalizedPassword)) {
    passwordHashCache.set(
      normalizedPassword,
      await bcrypt.hash(normalizedPassword, HASH_ROUNDS)
    );
  }
  return passwordHashCache.get(normalizedPassword);
}

async function connectToDatabase() {
  const mongoUri = normalizeRequiredEnv(
    process.env.MONGODB_URI,
    "MONGODB_URI",
    "Missing MongoDB connection string."
  );

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(mongoUri);
  }
}

async function disconnectFromDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

async function ensureDepartment({
  code,
  name,
  description = undefined,
  adminEnabled = undefined,
  isActive = undefined,
  systemDisabledReason = undefined,
} = {}) {
  const normalizedCode = normalizeCode(code);
  const normalizedName = normalizeName(name);
  if (!normalizedCode || !normalizedName) {
    throw new Error("Department requires non-empty code and name.");
  }

  const setPatch = {
    code: normalizedCode,
    name: normalizedName,
  };

  if (description !== undefined) {
    setPatch.description = normalizeNullableText(description);
  }
  if (adminEnabled !== undefined) {
    setPatch.adminEnabled = Boolean(adminEnabled);
  }
  if (isActive !== undefined) {
    setPatch.isActive = Boolean(isActive);
  }
  if (systemDisabledReason !== undefined) {
    setPatch.systemDisabledReason = systemDisabledReason;
  }

  return Department.findOneAndUpdate(
    { code: normalizedCode },
    { $set: setPatch },
    { new: true, upsert: true, runValidators: true }
  );
}

async function ensureStaff({
  email,
  password,
  displayName,
  role,
  departmentId = null,
  status = "ACTIVE",
} = {}) {
  const normalizedEmail = normalizeEmail(email);
  const normalizedDisplayName = normalizeName(displayName);
  if (!normalizedEmail || !normalizedDisplayName) {
    throw new Error("Staff requires non-empty email and displayName.");
  }

  const passwordHash = await getPasswordHash(password);

  return Staff.findOneAndUpdate(
    { email: normalizedEmail },
    {
      $set: {
        email: normalizedEmail,
        passwordHash,
        displayName: normalizedDisplayName,
        role: normalizeRole(role),
        departmentId: departmentId ?? null,
        status: normalizeStatus(status),
      },
    },
    { new: true, upsert: true, runValidators: true }
  );
}

async function ensureCategory({ name, description = null, createdBy = null } = {}) {
  const normalizedName = normalizeName(name);
  if (!normalizedName) {
    throw new Error("Category requires non-empty name.");
  }
  const nameLower = normalizedName.toLowerCase();

  return Category.findOneAndUpdate(
    { nameLower },
    {
      $set: {
        name: normalizedName,
        nameLower,
        description: normalizeCategoryDescription(description),
        createdBy: createdBy ?? null,
      },
    },
    { new: true, upsert: true, runValidators: true }
  );
}

async function ensureAcademicYear({
  name,
  startDate = null,
  closureDate,
  finalClosureDate,
  isActive = false,
} = {}) {
  const normalizedName = normalizeName(name);
  if (!normalizedName || !closureDate || !finalClosureDate) {
    throw new Error(
      "AcademicYear requires non-empty name, closureDate, and finalClosureDate."
    );
  }

  const normalizedStartDate = startDate ? new Date(startDate) : null;
  const normalizedClosureDate = new Date(closureDate);
  const normalizedFinalClosureDate = new Date(finalClosureDate);

  if (Boolean(isActive)) {
    await AcademicYear.updateMany(
      { isActive: true, name: { $ne: normalizedName } },
      { $set: { isActive: false } }
    );
  }

  return AcademicYear.findOneAndUpdate(
    { name: normalizedName },
    {
      $set: {
        name: normalizedName,
        startDate: normalizedStartDate,
        closureDate: normalizedClosureDate,
        finalClosureDate: normalizedFinalClosureDate,
        isActive: Boolean(isActive),
      },
    },
    { new: true, upsert: true, runValidators: true }
  );
}

async function ensureSystemConfig(patch = {}) {
  return SystemConfig.findOneAndUpdate(
    { singletonKey: "default" },
    { $set: patch, $setOnInsert: { singletonKey: "default" } },
    { new: true, upsert: true, runValidators: true }
  );
}

async function ensureTermsConsent({
  userId,
  version = "v1",
  acceptedAt = new Date(),
  ip = null,
  userAgent = null,
} = {}) {
  return TermsConsent.findOneAndUpdate(
    { userId },
    {
      $set: {
        userId,
        version,
        acceptedAt,
        ip,
        userAgent,
      },
    },
    { new: true, upsert: true, runValidators: true }
  );
}

async function recomputeDepartmentState(departmentId) {
  const normalizedDepartmentId = normalizeDepartmentId(departmentId);
  if (!normalizedDepartmentId) {
    return null;
  }

  const department = await Department.findById(normalizedDepartmentId);
  if (!department) {
    return null;
  }

  const activeCoordinator = await Staff.findOne({
    departmentId: department._id,
    role: "QA_COORDINATOR",
    status: "ACTIVE",
  })
    .select("_id")
    .lean();

  const hasActiveCoordinator = Boolean(activeCoordinator);
  const nextSystemDisabledReason = hasActiveCoordinator
    ? SYSTEM_DISABLED_REASON.NONE
    : SYSTEM_DISABLED_REASON.NO_COORDINATOR;
  const nextIsActive = Boolean((department.adminEnabled !== false) && hasActiveCoordinator);

  if (
    department.systemDisabledReason !== nextSystemDisabledReason ||
    department.isActive !== nextIsActive
  ) {
    return Department.findByIdAndUpdate(
      department._id,
      {
        $set: {
          systemDisabledReason: nextSystemDisabledReason,
          isActive: nextIsActive,
        },
      },
      { new: true, runValidators: true }
    );
  }

  return department;
}

async function recomputeDepartmentsState(departmentIds = []) {
  const uniqueIds = [
    ...new Set(departmentIds.map((departmentId) => normalizeDepartmentId(departmentId)).filter(Boolean)),
  ];
  if (uniqueIds.length === 0) {
    return [];
  }
  return Promise.all(uniqueIds.map((departmentId) => recomputeDepartmentState(departmentId)));
}

async function safeRemoveDirectory(relativePath) {
  if (!relativePath) {
    return;
  }

  const targetPath = path.resolve(backendRootDirectory, relativePath);
  if (
    targetPath !== backendRootDirectory &&
    !targetPath.startsWith(`${backendRootDirectory}${path.sep}`)
  ) {
    throw new Error(`Refusing to delete path outside backend root: ${targetPath}`);
  }

  await fs.rm(targetPath, { recursive: true, force: true });
}

async function runSeed(seedFn, { label = "Seed" } = {}) {
  try {
    await connectToDatabase();
    await seedFn();
  } catch (error) {
    console.error(`${label} failed:`, error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    try {
      await disconnectFromDatabase();
    } catch (disconnectError) {
      console.error(
        "Failed to disconnect from MongoDB:",
        disconnectError instanceof Error ? disconnectError.message : disconnectError
      );
      process.exitCode = 1;
    }
  }
}

export {
  AcademicYear,
  Category,
  Comment,
  Department,
  Idea,
  IdeaAttachment,
  IdeaView,
  IdeaVote,
  Notification,
  Report,
  Staff,
  TermsConsent,
  SYSTEM_DISABLED_REASON,
  backendRootDirectory,
  connectToDatabase,
  disconnectFromDatabase,
  ensureAcademicYear,
  ensureCategory,
  ensureDepartment,
  ensureStaff,
  ensureSystemConfig,
  ensureTermsConsent,
  getPasswordHash,
  getSeedPassword,
  recomputeDepartmentState,
  recomputeDepartmentsState,
  runSeed,
  safeRemoveDirectory,
};

