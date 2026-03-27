import Category from "./category.schema.js";

async function create(data) {
  return Category.create(data);
}

async function findById(id) {
  return Category.findById(id);
}

async function findByNormalizedName(nameLower) {
  return Category.findOne({ nameLower: String(nameLower || "").trim() });
}

async function findAll({ page = 1, limit = 20, sort = { createdAt: -1 } } = {}) {
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Category.find({}).sort(sort).skip(skip).limit(limit),
    Category.countDocuments({}),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}

async function deleteById(id) {
  return Category.findByIdAndDelete(id);
}

async function updateById(id, patch) {
  return Category.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
}

export const categoryRepo = {
  create,
  findById,
  findByNormalizedName,
  findAll,
  updateById,
  deleteById,
};
