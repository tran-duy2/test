import Staff from "./staff.schema.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildListQuery({ q, departmentId, role, status } = {}) {
  const query = {};

  if (departmentId) {
    query.departmentId = departmentId;
  }

  if (role) {
    query.role = role;
  }

  if (status) {
    query.status = status;
  }

  const keyword = String(q || "").trim();
  if (keyword) {
    const pattern = new RegExp(escapeRegex(keyword), "i");
    query.$or = [{ email: pattern }, { displayName: pattern }];
  }

  return query;
}

async function findByEmail(email, { includePassword = true } = {}) {
  const normalized = String(email || "").trim().toLowerCase();
  let query = Staff.findOne({ email: normalized });

  if (includePassword) {
    query = query.select("+passwordHash");
  }

  return query;
}

async function findById(id) {
  return Staff.findById(id).populate("departmentId");
}

async function create(data) {
  return Staff.create(data);
}

async function createMany(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return [];
  }

  return Staff.insertMany(items, { ordered: false });
}

async function findAll({ page = 1, limit = 20, sort = { createdAt: -1 }, q, departmentId, role, status } = {}) {
  const skip = (page - 1) * limit;
  const query = buildListQuery({ q, departmentId, role, status });

  const [items, total] = await Promise.all([
    Staff.find(query).populate("departmentId").sort(sort).skip(skip).limit(limit),
    Staff.countDocuments(query),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}

async function updateById(id, patch, options = {}) {
  const queryOptions = {
    new: true,
    runValidators: true,
    ...options,
  };

  return Staff.findByIdAndUpdate(id, patch, queryOptions).populate("departmentId");
}

async function findCoordinatorByDepartment(departmentId, excludedId = null) {
  const query = {
    departmentId,
    role: "QA_COORDINATOR",
    status: "ACTIVE",
  };

  if (excludedId) {
    query._id = { $ne: excludedId };
  }

  return Staff.findOne(query);
}

async function findActiveCoordinatorsByDepartmentIds(departmentIds = []) {
  if (!Array.isArray(departmentIds) || departmentIds.length === 0) {
    return [];
  }

  return Staff.find({
    departmentId: { $in: departmentIds },
    role: "QA_COORDINATOR",
    status: "ACTIVE",
  }).populate("departmentId");
}

async function existsByDepartmentId(departmentId) {
  return Boolean(await Staff.exists({ departmentId }));
}

async function findAllForExport() {
  return Staff.find({}).populate("departmentId").sort({ createdAt: -1, _id: -1 });
}

export const staffRepo = {
  findByEmail,
  findById,
  create,
  createMany,
  findAll,
  updateById,
  findCoordinatorByDepartment,
  findActiveCoordinatorsByDepartmentIds,
  existsByDepartmentId,
  findAllForExport,
};
