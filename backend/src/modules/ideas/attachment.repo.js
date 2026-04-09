import IdeaAttachment from "./attachment.schema.js";

async function createMany(records = []) {
  if (!Array.isArray(records) || records.length === 0) {
    return [];
  }

  return IdeaAttachment.insertMany(records, { ordered: true });
}

async function findByIdeaId(ideaId) {
  return IdeaAttachment.find({ ideaId }).sort({ createdAt: 1 });
}
async function findByIdeaIds(ideaIds = []) {
  if (!Array.isArray(ideaIds) || ideaIds.length === 0) {
    return [];
  }

  return IdeaAttachment.find({ ideaId: { $in: ideaIds } }).sort({ ideaId: 1, createdAt: 1 });
}
async function findById(id) {
  return IdeaAttachment.findById(id);
}

async function deleteByIdeaId(ideaId) {
  return IdeaAttachment.deleteMany({ ideaId });
}

export const attachmentRepo = {
  createMany,
  findByIdeaId,
  findByIdeaIds,
  findById,
  deleteByIdeaId,
};