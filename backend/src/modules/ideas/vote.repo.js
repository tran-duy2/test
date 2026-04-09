import mongoose from "mongoose";
import IdeaVote from "./vote.schema.js";

async function findByIdeaAndVoter(ideaId, voterId) {
  return IdeaVote.findOne({ ideaId, voterId });
}

async function createVote({ ideaId, voterId, type }) {
  return IdeaVote.create({ ideaId, voterId, type });
}

async function updateVoteType(voteId, type) {
  return IdeaVote.findByIdAndUpdate(
    voteId,
    {
      $set: { type },
    },
    {
      new: true,
      runValidators: true,
    }
  );
}

async function summarizeByIdeaId(ideaId) {
  const [summary] = await IdeaVote.aggregate([
    {
      $match: { ideaId: new mongoose.Types.ObjectId(String(ideaId)) },
    },
    {
      $group: {
        _id: null,
        upCount: {
          $sum: {
            $cond: [{ $eq: ["$type", "UP"] }, 1, 0],
          },
        },
        downCount: {
          $sum: {
            $cond: [{ $eq: ["$type", "DOWN"] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        upCount: 1,
        downCount: 1,
        score: { $subtract: ["$upCount", "$downCount"] },
      },
    },
  ]);

  if (!summary) {
    return {
      score: 0,
      upCount: 0,
      downCount: 0,
    };
  }

  return {
    score: Number(summary.score ?? 0),
    upCount: Number(summary.upCount ?? 0),
    downCount: Number(summary.downCount ?? 0),
  };
}

async function summarizeByIdeaIds(ideaIds = []) {
  if (!Array.isArray(ideaIds) || ideaIds.length === 0) {
    return new Map();
  }

  const normalizedIds = ideaIds
    .map((id) => String(id || "").trim())
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  if (normalizedIds.length === 0) {
    return new Map();
  }

  const summaries = await IdeaVote.aggregate([
    {
      $match: { ideaId: { $in: normalizedIds } },
    },
    {
      $group: {
        _id: "$ideaId",
        upCount: {
          $sum: {
            $cond: [{ $eq: ["$type", "UP"] }, 1, 0],
          },
        },
        downCount: {
          $sum: {
            $cond: [{ $eq: ["$type", "DOWN"] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        ideaId: "$_id",
        upCount: 1,
        downCount: 1,
        score: { $subtract: ["$upCount", "$downCount"] },
      },
    },
  ]);

  const result = new Map();
  for (const summary of summaries) {
    const ideaId = String(summary?.ideaId ?? "").trim();
    if (!ideaId) continue;
    result.set(ideaId, {
      score: Number(summary?.score ?? 0),
      upCount: Number(summary?.upCount ?? 0),
      downCount: Number(summary?.downCount ?? 0),
    });
  }

  return result;
}

export const voteRepo = {
  findByIdeaAndVoter,
  createVote,
  updateVoteType,
  summarizeByIdeaId,
  summarizeByIdeaIds,
};
