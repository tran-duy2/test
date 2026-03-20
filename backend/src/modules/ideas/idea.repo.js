import Idea from "./idea.schema.js";

function applyReadModel(query) {
return query
.populate({ path: "categoryId", select: "name description" })
.populate({ path: "authorId", select: "displayName role" })
.populate({ path: "departmentId", select: "code name" });
}

async function create(data) {
return Idea.create(data);
}

async function findById(id) {
return Idea.findById(id);
}

async function findDetailById(id) {
return applyReadModel(Idea.findById(id));
}

async function findAll({ page = 1, limit = 5, sort = { createdAt: -1 } } = {}) {
const skip = (page - 1) * limit;
const query = {};

const [items, total] = await Promise.all([
applyReadModel(Idea.find(query)).sort(sort).skip(skip).limit(limit),
Idea.countDocuments(query),
]);

return {
items,
page,
limit,
total,
totalPages: total === 0 ? 0 : Math.ceil(total / limit),
};
}

async function updateById(id, patch) {
return Idea.findByIdAndUpdate(id, patch, { new: true });
}

async function incrementViewCount(id) {
  return Idea.updateOne({ _id: id }, { $inc: { viewCount: 1 } });
}

async function deleteById(id) {
return Idea.findByIdAndDelete(id);
}

export const ideaRepo = {
create,
findById,
findDetailById,
findAll,
updateById,
  incrementViewCount,
deleteById,
};