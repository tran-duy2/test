import mongoose from "mongoose";

const IdeaSchema = new mongoose.Schema(
{
title: { type: String, required: true, trim: true },
description: { type: String, required: true, trim: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    categoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category", index: true }],
authorId: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null, index: true },
academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: "AcademicYear", required: true, index: true },
isAnonymous: { type: Boolean, default: false },
attachmentCount: { type: Number, default: 0, min: 0 },
    viewCount: { type: Number, default: 0, min: 0 },
    uniqueViewCount: { type: Number, default: 0, min: 0 },
},
{ timestamps: true, versionKey: false }
);

IdeaSchema.index({ authorId: 1, createdAt: -1 });
IdeaSchema.index({ departmentId: 1, createdAt: -1 });
IdeaSchema.index({ academicYearId: 1, createdAt: -1 });
IdeaSchema.index({ viewCount: -1, createdAt: -1, _id: -1 });

IdeaSchema.set("toJSON", {
transform: (_doc, ret) => {
ret.id = String(ret._id);
delete ret._id;
return ret;
},
});

const Idea = mongoose.models.Idea || mongoose.model("Idea", IdeaSchema);

export default Idea;