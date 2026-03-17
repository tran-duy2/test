import Idea from "./idea.schema.js";

async function create(data) {
  return Idea.create(data);
}

async function findById(id) {
  return Idea.findById(id);
}

export const ideaRepo = {
  create,
  findById,
};