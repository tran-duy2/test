import mongoose from "mongoose";
import Idea from "./idea.schema.js";
import IdeaVote from "./vote.schema.js";

function applyReadModel(query) {
  // Populate common read-model fields used by services/controllers.
  return query
    .populate({ path: "categoryId", select: "name description" })
    .populate({ path: "academicYearId", select: "name startDate closureDate finalClosureDate isActive" })
    .populate({ path: "authorId", select: "displayName role" })
    .populate({ path: "departmentId", select: "code name" });
}

function normalizeObjectId(value) {
  if (!mongoose.isValidObjectId(value)) return value;
  return new mongoose.Types.ObjectId(String(value));
}

function buildIdeaQuery({ categoryId, departmentId, academicYearId, authorId, fromDate, toDate } = {}) {
  const query = {};

  if (categoryId) {
    query.categoryId = normalizeObjectId(categoryId);
  }

  if (departmentId) {
    query.departmentId = normalizeObjectId(departmentId);
  }

  if (academicYearId) {
    query.academicYearId = normalizeObjectId(academicYearId);
  }

  if (authorId) {
    query.authorId = normalizeObjectId(authorId);
  }

  if (fromDate || toDate) {
    query.createdAt = {};
    if (fromDate) {
      query.createdAt.$gte = fromDate;
    }
    if (toDate) {
      query.createdAt.$lte = toDate;
    }
  }

  return query;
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

async function findAll({
  page = 1,
  limit = 5,
  sort = { createdAt: -1 },
  categoryId,
  departmentId,
  academicYearId,
  authorId,
  fromDate,
  toDate,
} = {}) {
  const skip = (page - 1) * limit;
  const query = buildIdeaQuery({ categoryId, departmentId, academicYearId, authorId, fromDate, toDate });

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

async function findMostPopular({
  academicYearId,
  page = 1,
  limit = 5,
  categoryId,
  departmentId,
  authorId,
  fromDate,
  toDate,
} = {}) {
  const skip = (page - 1) * limit;
  const matchQuery = buildIdeaQuery({ categoryId, departmentId, academicYearId, authorId, fromDate, toDate });

  const [rankedItems, total] = await Promise.all([
    Idea.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: IdeaVote.collection.name,
          localField: "_id",
          foreignField: "ideaId",
          as: "votes",
        },
      },
      {
        $addFields: {
          upCount: {
            $size: {
              $filter: {
                input: "$votes",
                as: "vote",
                cond: { $eq: ["$$vote.type", "UP"] },
              },
            },
          },
          downCount: {
            $size: {
              $filter: {
                input: "$votes",
                as: "vote",
                cond: { $eq: ["$$vote.type", "DOWN"] },
              },
            },
          },
        },
      },
      {
        $addFields: {
          score: { $subtract: ["$upCount", "$downCount"] },
        },
      },
      {
        $sort: {
          score: -1,
          viewCount: -1,
          createdAt: -1,
          _id: -1,
        },
      },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          score: 1,
          upCount: 1,
          downCount: 1,
        },
      },
    ]),
    Idea.countDocuments(matchQuery),
  ]);

  const ideaIds = rankedItems.map((item) => item._id);
  if (ideaIds.length === 0) {
    return {
      items: [],
      page,
      limit,
      total,
      totalPages: 0,
    };
  }

  const ideas = await applyReadModel(Idea.find({ _id: { $in: ideaIds } }));
  const ideasById = new Map(ideas.map((idea) => [String(idea._id), idea]));

  return {
    items: rankedItems
      .map((item) => {
        const idea = ideasById.get(String(item._id));
        if (!idea) return null;

        const base = typeof idea.toObject === "function" ? idea.toObject() : { ...idea };
        return {
          ...base,
          score: Number(item.score ?? 0),
          upCount: Number(item.upCount ?? 0),
          downCount: Number(item.downCount ?? 0),
        };
      })
      .filter(Boolean),
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}

async function findMostViewed({
  page = 1,
  limit = 5,
  categoryId,
  departmentId,
  academicYearId,
  authorId,
  fromDate,
  toDate,
} = {}) {
  const skip = (page - 1) * limit;
  const query = buildIdeaQuery({ categoryId, departmentId, academicYearId, authorId, fromDate, toDate });

  const [items, total] = await Promise.all([
    applyReadModel(Idea.find(query))
      .sort({ viewCount: -1, createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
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

async function findByAcademicYear(academicYearId) {
  const normalizedAcademicYearId = normalizeObjectId(academicYearId);
  return applyReadModel(Idea.find({ academicYearId: normalizedAcademicYearId })).sort({ createdAt: -1 });
}

async function updateById(id, patch) {
  return Idea.findByIdAndUpdate(id, patch, { new: true });
}

async function incrementViewCount(id) {
  return Idea.updateOne({ _id: id }, { $inc: { viewCount: 1 } });
}

async function incrementUniqueViewCount(id) {
  return Idea.updateOne({ _id: id }, { $inc: { uniqueViewCount: 1 } });
}

async function deleteById(id) {
  return Idea.findByIdAndDelete(id);
}

async function existsByCategoryId(categoryId) {
  return Boolean(await Idea.exists({ categoryId }));
}

async function countByDepartment({ academicYearId = null } = {}) {
  const matchStage = {};
  if (academicYearId) {
    matchStage.academicYearId = normalizeObjectId(academicYearId);
  }

  const pipeline = [];
  if (Object.keys(matchStage).length > 0) {
    pipeline.push({ $match: matchStage });
  }
  pipeline.push({
    $group: {
      _id: "$departmentId",
      ideasCount: { $sum: 1 },
    },
  });

  return Idea.aggregate(pipeline);
}

async function countByCategory({ academicYearId = null } = {}) {
  const matchStage = {};
  if (academicYearId) {
    matchStage.academicYearId = normalizeObjectId(academicYearId);
  }

  const pipeline = [];
  if (Object.keys(matchStage).length > 0) {
    pipeline.push({ $match: matchStage });
  }

  pipeline.push({
    $group: {
      _id: "$categoryId",
      ideasCount: { $sum: 1 },
    },
  });

  return Idea.aggregate(pipeline);
}

async function countByAuthor({ academicYearId = null } = {}) {
  const matchStage = {};
  if (academicYearId) {
    matchStage.academicYearId = normalizeObjectId(academicYearId);
  }

  const pipeline = [];
  if (Object.keys(matchStage).length > 0) {
    pipeline.push({ $match: matchStage });
  }

  pipeline.push({
    $group: {
      _id: "$authorId",
      ideasCount: { $sum: 1 },
    },
  });

  return Idea.aggregate(pipeline);
}

async function countByDay({ days = 14, academicYearId = null } = {}) {
  const matchStage = {
    createdAt: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) },
  };
  if (academicYearId) {
    matchStage.academicYearId = normalizeObjectId(academicYearId);
  }

  return Idea.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
          },
        },
        ideasCount: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
}

export const ideaRepo = {
  create,
  findById,
  findDetailById,
  findAll,
  findMostPopular,
  findMostViewed,
  findByAcademicYear,
  updateById,
  incrementViewCount,
  incrementUniqueViewCount,
  deleteById,
  existsByCategoryId,
  countByDepartment,
  countByCategory,
  countByAuthor,
  countByDay,
};
