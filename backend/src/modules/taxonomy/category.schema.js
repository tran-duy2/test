import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        nameLower: { type: String, required: true, trim: true },
        description: { type: String, trim: true, default: null },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    },
    { timestamps: true, versionKey: false }
);

CategorySchema.index({ nameLower: 1 }, { unique: true });

CategorySchema.set("toJSON", {
    transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.nameLower;
        return ret;
    },
});

const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);

export default Category;