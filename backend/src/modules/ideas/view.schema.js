import mongoose from "mongoose";

const IdeaViewSchema = new mongoose.Schema(
  {
    ideaId: { type: mongoose.Schema.Types.ObjectId, ref: "Idea", required: true },
    viewerId: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true },
    lastViewedAt: { type: Date, required: true, default: Date.now },
  },
  { versionKey: false }
);

IdeaViewSchema.index({ ideaId: 1, viewerId: 1 }, { unique: true });

const IdeaView = mongoose.models.IdeaView || mongoose.model("IdeaView", IdeaViewSchema);

export default IdeaView;