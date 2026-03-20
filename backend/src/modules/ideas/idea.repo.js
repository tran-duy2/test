import Idea from "./idea.schema.js";

async function create(data) {
  return Idea.create(data);
}

async function findById(id) {
  return Idea.findById(id);
}
async function updateById(id, patch) {
  return Idea.findByIdAndUpdate(id, patch, { new: true });
}

async function deleteById(id) {
  return Idea.findByIdAndDelete(id);
}


export const ideaRepo = {
  create,
  findById,
  updateById,
  deleteById,
};