import mongoose from "mongoose";
import Comment from "./comment.schema.js";
import Idea from "./idea.schema.js";

function normalizeObjectId(value) {
  if (!mongoose.isValidObjectId(value)) {
    return value;
  }
  return new mongoose.Types.ObjectId(String(value));
}

function buildLatestFiltersPipeline({ categoryId, departmentId, academicYearId } = {}) {
  const pipeline = [];
  const ideaMatch = {};

  if (categoryId) {
    ideaMatch["idea.categoryId"] = normalizeObjectId(categoryId);
  }

  if (departmentId) {
    ideaMatch["idea.departmentId"] = normalizeObjectId(departmentId);
  }

  if (academicYearId) {
    ideaMatch["idea.academicYearId"] = normalizeObjectId(academicYearId);
  }

  if (Object.keys(ideaMatch).length > 0) {
    pipeline.push({ $match: ideaMatch });
  }

  return pipeline;
}

async function create(data) {
  return Comment.create(data);
}

async function findLatest({
  limit = 5,
  sort = { createdAt: -1, _id: -1 },
  categoryId,
  departmentId,
  academicYearId,
  fromDate,
  toDate,
} = {}) {
  const commentMatch = {};
  if (fromDate || toDate) {
    commentMatch.createdAt = {};
    if (fromDate) {
      commentMatch.createdAt.$gte = fromDate;
    }
    if (toDate) {
      commentMatch.createdAt.$lte = toDate;
    }
  }

  const pipeline = [];
  if (Object.keys(commentMatch).length > 0) {
    pipeline.push({ $match: commentMatch });
  }

  pipeline.push({
    $lookup: {
      from: Idea.collection.name,
      localField: "ideaId",
      foreignField: "_id",
      as: "idea",
    },
  });
  pipeline.push({ $unwind: "$idea" });
  pipeline.push(...buildLatestFiltersPipeline({ categoryId, departmentId, academicYearId }));
  pipeline.push({ $sort: sort });
  pipeline.push({ $limit: limit });
  pipeline.push({ $project: { _id: 1 } });

  const rows = await Comment.aggregate(pipeline);
  const commentIds = rows.map((row) => row._id);
  if (commentIds.length === 0) {
    return [];
  }

  const comments = await Comment.find({ _id: { $in: commentIds } })
    .populate({ path: "ideaId", select: "title" })
    .populate({ path: "authorId", select: "displayName role" });

  const commentsById = new Map(comments.map((item) => [String(item._id), item]));
  return commentIds.map((id) => commentsById.get(String(id))).filter(Boolean);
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

async function countLatest({
  categoryId,
  departmentId,
  academicYearId,
  fromDate,
  toDate,
} = {}) {
  const commentMatch = {};
  if (fromDate || toDate) {
    commentMatch.createdAt = {};
    if (fromDate) {
      commentMatch.createdAt.$gte = fromDate;
    }
    if (toDate) {
      commentMatch.createdAt.$lte = toDate;
    }
  }

  const pipeline = [];
  if (Object.keys(commentMatch).length > 0) {
    pipeline.push({ $match: commentMatch });
  }

  pipeline.push({
    $lookup: {
      from: Idea.collection.name,
      localField: "ideaId",
      foreignField: "_id",
      as: "idea",
    },
  });
  pipeline.push({ $unwind: "$idea" });
  pipeline.push(...buildLatestFiltersPipeline({ categoryId, departmentId, academicYearId }));
  pipeline.push({ $count: "total" });

  const result = await Comment.aggregate(pipeline);
  return Number(result[0]?.total ?? 0);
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
  countLatest,
  findByIdeaIds,
};
