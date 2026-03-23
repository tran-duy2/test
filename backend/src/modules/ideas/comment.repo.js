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

async function countByIdeaId(ideaId) {
  return Comment.countDocuments({ ideaId });
}

async function countAll() {
  return Comment.countDocuments({});
}

export const commentRepo = {
  create,
  findLatest,
  listByIdeaId,
  countByIdeaId,
  countAll,
};