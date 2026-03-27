import Comment from "./comment.schema.js";

async function create(data) {
  return Comment.create(data);
}

async function findLatest({ limit = 5, sort = { createdAt: -1, _id: -1 } } = {}) {
  return Comment.find({})
    .populate({ path: "ideaId", select: "title" })
    .populate({ path: "authorId", select: "displayName role" })
    .sort(sort)
    .limit(limit);
}

async function listByIdeaId(ideaId, { page = 1, limit = 10, sort = { createdAt: -1, _id: -1 } } = {}) {
  const skip = (page - 1) * limit;

  return Comment.find({ ideaId })
    .populate({ path: "authorId", select: "displayName role" })
    .sort(sort)
    .skip(skip)
    .limit(limit);
}

async function findById(id) {
  return Comment.findById(id).populate({ path: "authorId", select: "displayName role" });
}

async function updateById(id, patch) {
  return Comment.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).populate({
    path: "authorId",
    select: "displayName role",
  });
}

async function deleteById(id) {
  return Comment.findByIdAndDelete(id);
}

async function countByIdeaId(ideaId) {
  return Comment.countDocuments({ ideaId });
}

async function countAll() {
  return Comment.countDocuments({});
}

async function findByIdeaIds(ideaIds = []) {
  if (!Array.isArray(ideaIds) || ideaIds.length === 0) {
    return [];
  }

  return Comment.find({ ideaId: { $in: ideaIds } })
    .populate({ path: "authorId", select: "displayName role email departmentId" })
    .sort({ createdAt: -1, _id: -1 });
}

export const commentRepo = {
  create,
  findLatest,
  listByIdeaId,
  findById,
  updateById,
  deleteById,
  countByIdeaId,
  countAll,
  findByIdeaIds,
};