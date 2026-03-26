try {
  await import("dotenv/config");
} catch {
  // Continue when dotenv is unavailable; direct env injection still works.
}

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Staff from "../src/modules/organizational-directory/staff.schema.js";

const DEFAULT_ADMIN_EMAIL = "admin@uni.edu";
const DEFAULT_ADMIN_DISPLAY_NAME = "Administrator";
const HASH_ROUNDS = 10;

function normalizeRequiredEnv(value, fieldName, errorMessage) {
  const normalizedValue = String(value ?? "").trim();

  if (!normalizedValue) {
    throw new Error(`${errorMessage} (${fieldName})`);
  }

  return normalizedValue;
}

function normalizeEmail(value) {
  const normalizedEmail = String(value ?? DEFAULT_ADMIN_EMAIL).trim().toLowerCase();

  if (!normalizedEmail) {
    throw new Error("SEED_ADMIN_EMAIL is empty after normalization.");
  }

  return normalizedEmail;
}

function normalizeDisplayName(value) {
  const normalizedDisplayName = String(value ?? DEFAULT_ADMIN_DISPLAY_NAME).trim();
  return normalizedDisplayName || DEFAULT_ADMIN_DISPLAY_NAME;
}

async function seedAdmin() {
  const mongoUri = normalizeRequiredEnv(
    process.env.MONGODB_URI,
    "MONGODB_URI",
    "Missing MongoDB connection string."
  );
  const adminPassword = normalizeRequiredEnv(
    process.env.SEED_ADMIN_PASSWORD,
    "SEED_ADMIN_PASSWORD",
    "Missing admin seed password."
  );
  const adminEmail = normalizeEmail(process.env.SEED_ADMIN_EMAIL);
  const adminDisplayName = normalizeDisplayName(process.env.SEED_ADMIN_DISPLAY_NAME);

  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri);

  console.log(`Seeding admin account for ${adminEmail}...`);

  const passwordHash = await bcrypt.hash(adminPassword, HASH_ROUNDS);
  const existingAdmin = await Staff.findOne({ email: adminEmail });

  if (existingAdmin) {
    existingAdmin.email = adminEmail;
    existingAdmin.passwordHash = passwordHash;
    existingAdmin.displayName = adminDisplayName;
    existingAdmin.role = "ADMIN";
    existingAdmin.departmentId = null;
    existingAdmin.status = "ACTIVE";
    await existingAdmin.save();

    console.log(`Admin updated: ${adminEmail}`);
    return;
  }

  await Staff.create({
    email: adminEmail,
    passwordHash,
    displayName: adminDisplayName,
    role: "ADMIN",
    departmentId: null,
    status: "ACTIVE",
  });

  console.log(`Admin created: ${adminEmail}`);
}

async function run() {
  try {
    await seedAdmin();
    console.log("Admin seed completed.");
  } catch (error) {
    console.error("Admin seed failed:", error instanceof Error ? error.message : error);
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