import { fileURLToPath } from "url";
import { seedAccounts } from "./seed-accounts.js";
import {
  ensureAcademicYear,
  ensureCategory,
  ensureDepartment,
  ensureSystemConfig,
  ensureTermsConsent,
  recomputeDepartmentsState,
  runSeed,
  Staff,
} from "./seed-utils.js";

const FOUNDATION_DEPARTMENTS = [
  {
    code: "IT",
    name: "Information Technology",
    description: "Technology operations, software delivery, and security services.",
  },
  {
    code: "BUS",
    name: "Business Administration",
    description: "Business, entrepreneurship, and operations disciplines.",
  },
];

const FOUNDATION_ACADEMIC_YEARS = [
  {
    name: "AY 2024-2025",
    startDate: "2024-09-01T00:00:00.000Z",
    closureDate: "2025-05-15T23:59:59.999Z",
    finalClosureDate: "2025-06-15T23:59:59.999Z",
    isActive: false,
  },
  {
    name: "AY 2025-2026",
    startDate: "2025-09-01T00:00:00.000Z",
    closureDate: "2026-05-15T23:59:59.999Z",
    finalClosureDate: "2026-06-15T23:59:59.999Z",
    isActive: true,
  },
];

const FOUNDATION_CATEGORIES = [
  {
    name: "Teaching Quality",
    description:
      "Improvements for curriculum quality, teaching methods, and learning outcomes.",
  },
  {
    name: "Digital Services",
    description:
      "Ideas for digital platforms, workflows, integration, and automation.",
  },
  {
    name: "Student Experience",
    description: "Ideas to improve student wellbeing and campus experience.",
  },
  {
    name: "Operations & Facilities",
    description: "Operational improvements for campus and support services.",
  },
];

async function seedFoundation() {
  await seedAccounts();

  const departmentsByCode = new Map();
  for (const departmentSeed of FOUNDATION_DEPARTMENTS) {
    const department = await ensureDepartment({
      code: departmentSeed.code,
      name: departmentSeed.name,
      description: departmentSeed.description,
      adminEnabled: true,
    });
    departmentsByCode.set(department.code, department);
  }

  await ensureSystemConfig({
    siteName: "UniIdeas",
    maintenanceMode: false,
    maxUploadFiles: 5,
    maxFileSizeMb: 10,
    defaultLocale: "en",
  });

  for (const academicYearSeed of FOUNDATION_ACADEMIC_YEARS) {
    await ensureAcademicYear(academicYearSeed);
  }

  const qaManager = await Staff.findOne({ email: "qa.manager@uni.edu" }).select("_id");
  for (const categorySeed of FOUNDATION_CATEGORIES) {
    await ensureCategory({
      name: categorySeed.name,
      description: categorySeed.description,
      createdBy: qaManager?._id ?? null,
    });
  }

  const activeStaff = await Staff.find({ status: "ACTIVE" }).select("_id");
  for (const staff of activeStaff) {
    await ensureTermsConsent({
      userId: staff._id,
      version: "v1",
      acceptedAt: new Date("2026-01-10T09:00:00.000Z"),
      ip: "127.0.0.1",
      userAgent: "seed-foundation/2.0",
    });
  }

  await recomputeDepartmentsState(
    Array.from(departmentsByCode.values()).map((department) => department._id)
  );

  console.log("Foundation seed completed.");
  console.log(`Departments: ${FOUNDATION_DEPARTMENTS.length}`);
  console.log(`Academic years: ${FOUNDATION_ACADEMIC_YEARS.length}`);
  console.log(`Categories: ${FOUNDATION_CATEGORIES.length}`);
}

export { seedFoundation };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runSeed(seedFoundation, { label: "Foundation seed" });
}

