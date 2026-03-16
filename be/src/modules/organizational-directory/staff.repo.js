import Staff from "./staff.schema.js";

async function findByEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  // Nếu schema có select:false cho passwordHash, thì cần .select("+passwordHash")
  return Staff.findOne({ email: normalized }).select("+passwordHash");
}

async function findById(id) {
  return Staff.findById(id);
}

export const staffRepo = { findByEmail, findById };