import { fileURLToPath } from "url";
import {
  ensureDepartment,
  ensureStaff,
  getSeedPassword,
  recomputeDepartmentsState,
  runSeed,
} from "./seed-utils.js";

const DEFAULT_ADMIN_EMAIL = "admin@uni.edu";
const DEFAULT_ADMIN_DISPLAY_NAME = "System Admin";

function normalizeAdminEmail() {
  const normalized = String(process.env.SEED_ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL)
    .trim()
    .toLowerCase();
  return normalized || DEFAULT_ADMIN_EMAIL;
}

function normalizeAdminDisplayName() {
  const normalized = String(
    process.env.SEED_ADMIN_DISPLAY_NAME ?? DEFAULT_ADMIN_DISPLAY_NAME
  ).trim();
  return normalized || DEFAULT_ADMIN_DISPLAY_NAME;
}

async function seedAccounts() {
  const sharedPassword = getSeedPassword({ required: true });
  const adminEmail = normalizeAdminEmail();
  const adminDisplayName = normalizeAdminDisplayName();

  console.log("Seeding role accounts...");
  console.log(
    `Shared password source: ${
      process.env.SEED_PASSWORD
        ? "SEED_PASSWORD"
        : process.env.SEED_DEFAULT_PASSWORD
          ? "SEED_DEFAULT_PASSWORD"
          : "default"
    }`
  );

  const itDepartment = await ensureDepartment({
    code: "IT",
    name: "Information Technology",
    description: "Core technology and platform operations.",
    adminEnabled: true,
  });

  const roleAccounts = [
    {
      email: adminEmail,
      displayName: adminDisplayName,
      role: "ADMIN",
      departmentId: null,
    },
    {
      email: "qa.manager@uni.edu",
      displayName: "QA Manager",
      role: "QA_MANAGER",
      departmentId: null,
    },
    {
      email: "qa.coordinator.it@uni.edu",
      displayName: "QA Coordinator IT",
      role: "QA_COORDINATOR",
      departmentId: itDepartment._id,
    },
    {
      email: "staff.it@uni.edu",
      displayName: "Academic Staff IT",
      role: "STAFF",
      departmentId: itDepartment._id,
    },
  ];

  for (const account of roleAccounts) {
    const savedStaff = await ensureStaff({
      email: account.email,
      password: sharedPassword,
      displayName: account.displayName,
      role: account.role,
      departmentId: account.departmentId,
      status: "ACTIVE",
    });
    console.log(`Upserted account: ${savedStaff.email} (${savedStaff.role})`);
  }

  await recomputeDepartmentsState([itDepartment._id]);
  console.log("Accounts seed completed.");
}

export { seedAccounts };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runSeed(seedAccounts, { label: "Accounts seed" });
}

