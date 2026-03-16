import mongoose from "mongoose";

const AcademicYearSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    startDate: { type: Date, default: null },
    closureDate: { type: Date, required: true },
    finalClosureDate: { type: Date, required: true },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

AcademicYearSchema.index({ name: 1 }, { unique: true });
AcademicYearSchema.index({ isActive: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

AcademicYearSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const AcademicYear =
  mongoose.models.AcademicYear || mongoose.model("AcademicYear", AcademicYearSchema);

export default AcademicYear;