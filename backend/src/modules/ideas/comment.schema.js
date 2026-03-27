import mongoose from "mongoose";

const CommentSchema = new mongoose.Schema(
  {
    ideaId: { type: mongoose.Schema.Types.ObjectId, ref: "Idea", required: true, index: true },
    parentCommentId: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
    content: { type: String, required: true, trim: true },
    isAnonymous: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

CommentSchema.index({ ideaId: 1, createdAt: -1 });
CommentSchema.index({ createdAt: -1, _id: -1 });

CommentSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const Comment = mongoose.models.Comment || mongoose.model("Comment", CommentSchema);

export default Comment;