try {
  await import("dotenv/config");
} catch {
  // Continue when dotenv is unavailable; direct env injection still works.
}

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Staff from "../src/modules/organizational-directory/staff.schema.js";
import Department from "../src/modules/organizational-directory/department.schema.js";

const HASH_ROUNDS = 10;
const DEFAULT_PASSWORD = process.env.SEED_DEFAULT_PASSWORD || "Admin@123456";

const ROLE_ACCOUNTS = [
  {
    email: "admin@uni.edu",
    displayName: "System Admin",
    role: "ADMIN",
    departmentCode: null,
    departmentName: null,
  },
  {
    email: "qa.manager@uni.edu",
    displayName: "QA Manager",
    role: "QA_MANAGER",
    departmentCode: null,
    departmentName: null,
  },
  {
    email: "qa.coordinator.it@uni.edu",
    displayName: "QA Coordinator IT",
    role: "QA_COORDINATOR",
    departmentCode: "IT",
    departmentName: "Information Technology",
  },
  {
    email: "staff.academic@uni.edu",
    displayName: "Academic Staff",
    role: "STAFF",
    departmentCode: "ACS",
    departmentName: "Academic Services",
  },
];

function normalizeRequiredEnv(value, fieldName, errorMessage) {
  const normalizedValue = String(value ?? "").trim();
  if (!normalizedValue) {
    throw new Error(`${errorMessage} (${fieldName})`);
  }
  return normalizedValue;
}

async function ensureDepartment(code, name) {
  if (!code || !name) return null;
  const normalizedCode = String(code).trim().toUpperCase();
  const normalizedName = String(name).trim();
  let department = await Department.findOne({ code: normalizedCode });
  if (!department) {
    department = await Department.create({
      code: normalizedCode,
      name: normalizedName,
      isActive: true,
    });
  }
  return department;
}

async function upsertRoleAccounts() {
  const mongoUri = normalizeRequiredEnv(
    process.env.MONGODB_URI,
    "MONGODB_URI",
    "Missing MongoDB connection string."
  );

  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri);

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, HASH_ROUNDS);

  for (const account of ROLE_ACCOUNTS) {
    const department = await ensureDepartment(account.departmentCode, account.departmentName);
    const normalizedEmail = String(account.email).trim().toLowerCase();

    const existing = await Staff.findOne({ email: normalizedEmail });
    if (existing) {
      existing.passwordHash = passwordHash;
      existing.displayName = account.displayName;
      existing.role = account.role;
      existing.departmentId = department?._id ?? null;
      existing.status = "ACTIVE";
      await existing.save();
      console.log(`Updated: ${normalizedEmail} (${account.role})`);
      continue;
    }

    await Staff.create({
      email: normalizedEmail,
      passwordHash,
      displayName: account.displayName,
      role: account.role,
      departmentId: department?._id ?? null,
      status: "ACTIVE",
    });
    console.log(`Created: ${normalizedEmail} (${account.role})`);
  }
}

async function run() {
  try {
    await upsertRoleAccounts();
    console.log("Role accounts seed completed.");
  } catch (error) {
    console.error("Role accounts seed failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    } catch (disconnectError) {
      console.error(
        "Failed to disconnect from MongoDB:",
        disconnectError instanceof Error ? disconnectError.message : disconnectError
      );
      process.exitCode = 1;
    }
  }
}

await run();
