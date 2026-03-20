import mongoose from "mongoose";

const IdeaAttachmentSchema = new mongoose.Schema(
  {
    ideaId: { type: mongoose.Schema.Types.ObjectId, ref: "Idea", required: true, index: true },
    uploaderId: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
    originalName: { type: String, required: true, trim: true },
    storedName: { type: String, required: true, trim: true },
    storagePath: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    sizeBytes: { type: Number, required: true, min: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

IdeaAttachmentSchema.index({ ideaId: 1, createdAt: 1 });

IdeaAttachmentSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const IdeaAttachment =
  mongoose.models.IdeaAttachment || mongoose.model("IdeaAttachment", IdeaAttachmentSchema);

export default IdeaAttachment;