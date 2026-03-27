import mongoose from "mongoose";

const SystemConfigSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, required: true, unique: true, default: "default" },
    siteName: { type: String, trim: true, default: "UniIdeas" },
    allowSelfRegistration: { type: Boolean, default: false },
    maintenanceMode: { type: Boolean, default: false },
    maxUploadFiles: { type: Number, min: 1, max: 20, default: 5 },
    maxFileSizeMb: { type: Number, min: 1, max: 100, default: 10 },
    defaultLocale: { type: String, trim: true, default: "en" },
  },
  { timestamps: true, versionKey: false }
);

SystemConfigSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const SystemConfig = mongoose.models.SystemConfig || mongoose.model("SystemConfig", SystemConfigSchema);

export default SystemConfig;
