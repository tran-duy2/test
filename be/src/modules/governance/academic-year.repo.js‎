import AcademicYear from "./academic-year.schema.js";

async function create(data) {
  return AcademicYear.create(data);
}

async function findById(id) {
  return AcademicYear.findById(id);
}

async function findByName(name) {
  return AcademicYear.findOne({ name: String(name || "").trim() });
}

async function findAll({ page = 1, limit = 20, sort = { createdAt: -1 } } = {}) {
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    AcademicYear.find({}).sort(sort).skip(skip).limit(limit),
    AcademicYear.countDocuments({}),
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

  return AcademicYear.findByIdAndUpdate(id, patch, queryOptions);
}

async function findActiveYear() {
  return AcademicYear.findOne({ isActive: true });
}

async function clearActiveYears(excludedId = null) {
  const query = excludedId ? { isActive: true, _id: { $ne: excludedId } } : { isActive: true };
  return AcademicYear.updateMany(query, { $set: { isActive: false } });
}

export const academicYearRepo = {
  create,
  findById,
  findByName,
  findAll,
  updateById,
  findActiveYear,
  clearActiveYears,
};