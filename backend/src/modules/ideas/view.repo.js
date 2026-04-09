import IdeaView from "./view.schema.js";

async function markViewed({ ideaId, viewerId, now }) {
  const updateResult = await IdeaView.updateOne(
    { ideaId, viewerId },
    {
      $setOnInsert: { ideaId, viewerId },
      $set: { lastViewedAt: now },
    },
    { upsert: true }
  );

  return Boolean(updateResult?.upsertedCount);
}

export const viewRepo = {
  markViewed,
};