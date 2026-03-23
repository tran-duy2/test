import Department from "./department.schema.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildListQuery({ q, isActive } = {}) {
  const query = {};

  if (typeof isActive === "boolean") {
    query.isActive = isActive;
  }

  const keyword = String(q || "").trim();
  if (keyword) {
    const pattern = new RegExp(escapeRegex(keyword), "i");
    query.$or = [{ code: pattern }, { name: pattern }];
  }

  return query;
}

async function create(data) {
  return Department.create(data);
}

async function findById(id) {
  return Department.findById(id);
}

async function findByCode(code) {
  const normalized = String(code || "").trim().toUpperCase();
  return Department.findOne({ code: normalized });
}

async function findAll({ page = 1, limit = 20, sort = { createdAt: -1 }, q, isActive } = {}) {
  const skip = (page - 1) * limit;
  const query = buildListQuery({ q, isActive });

  const [items, total] = await Promise.all([
    Department.find(query).sort(sort).skip(skip).limit(limit),
    Department.countDocuments(query),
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

  return Department.findByIdAndUpdate(id, patch, queryOptions);
}

async function deleteById(id) {
  return Department.findByIdAndDelete(id);
}

export const departmentRepo = {
  create,
  findById,
  findByCode,
  findAll,
  updateById,
  deleteById,
};