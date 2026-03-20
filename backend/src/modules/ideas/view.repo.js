import IdeaView from "./view.schema.js";

async function markViewedIfEligible({ ideaId, viewerId, now, cutoff }) {
  try {
    await IdeaView.findOneAndUpdate(
      {
        ideaId,
        viewerId,
        $or: [{ lastViewedAt: { $lte: cutoff } }, { lastViewedAt: { $exists: false } }],
      },
      {
        $setOnInsert: { ideaId, viewerId },
        $set: { lastViewedAt: now },
      },
      {
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    return true;
  } catch (error) {
    if (error?.code === 11000) {
      return false;
    }

    throw error;
  }
}

export const viewRepo = {
  markViewedIfEligible,
};