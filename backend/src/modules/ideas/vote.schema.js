import mongoose from "mongoose";

const IdeaVoteSchema = new mongoose.Schema(
  {
    ideaId: { type: mongoose.Schema.Types.ObjectId, ref: "Idea", required: true },
    voterId: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true },
    type: { type: String, enum: ["UP", "DOWN"], required: true },
  },
  { timestamps: true, versionKey: false }
);

IdeaVoteSchema.index({ ideaId: 1, voterId: 1 }, { unique: true });

IdeaVoteSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const IdeaVote = mongoose.models.IdeaVote || mongoose.model("IdeaVote", IdeaVoteSchema);

export default IdeaVote;