import SystemConfig from "./system-config.schema.js";

const SINGLETON_KEY = "default";

async function getOrCreateDefault() {
  let config = await SystemConfig.findOne({ singletonKey: SINGLETON_KEY });
  if (!config) {
    config = await SystemConfig.create({ singletonKey: SINGLETON_KEY });
  }
  return config;
}

async function updateDefault(patch = {}) {
  return SystemConfig.findOneAndUpdate(
    { singletonKey: SINGLETON_KEY },
    { $set: patch, $setOnInsert: { singletonKey: SINGLETON_KEY } },
    { new: true, upsert: true, runValidators: true }
  );
}

export const systemConfigRepo = {
  getOrCreateDefault,
  updateDefault,
};
