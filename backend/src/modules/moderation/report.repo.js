import Report from "./report.schema.js";

async function create(data) {
  return Report.create(data);
}

async function findById(id) {
  return Report.findById(id)
    .populate({ path: "reportedBy", select: "displayName email role" })
    .populate({ path: "resolvedBy", select: "displayName email role" })
    .populate({ path: "ideaId" })
    .populate({ path: "commentId", populate: { path: "authorId", select: "displayName email role" } });
}

async function findAll({ page = 1, limit = 20, status } = {}) {
  const skip = (page - 1) * limit;
  const query = {};
  if (status) query.status = status;

  const [items, total] = await Promise.all([
    Report.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "reportedBy", select: "displayName email role" })
      .populate({ path: "resolvedBy", select: "displayName email role" })
      .populate({ path: "ideaId" })
      .populate({ path: "commentId", populate: { path: "authorId", select: "displayName email role" } }),
    Report.countDocuments(query),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}

async function updateById(id, patch = {}) {
  return Report.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
}

export const reportRepo = {
  create,
  findById,
  findAll,
  updateById,
};
