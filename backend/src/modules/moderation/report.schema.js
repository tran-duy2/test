import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ["IDEA", "COMMENT"], required: true, index: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    ideaId: { type: mongoose.Schema.Types.ObjectId, ref: "Idea", default: null, index: true },
    commentId: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
    reason: { type: String, required: true, trim: true },
    details: { type: String, default: null, trim: true },
    status: { type: String, enum: ["OPEN", "RESOLVED"], default: "OPEN", index: true },
    resolutionAction: { type: String, enum: ["DISMISS", "DELETE_IDEA", "DELETE_COMMENT"], default: null },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null, index: true },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

ReportSchema.index({ status: 1, createdAt: -1 });

ReportSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const Report = mongoose.models.Report || mongoose.model("Report", ReportSchema);

export default Report;
