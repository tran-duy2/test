import mongoose from "mongoose";

const DepartmentSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    adminEnabled: { type: Boolean, default: true, index: true },
    systemDisabledReason: {
      type: String,
      enum: ["NONE", "NO_COORDINATOR"],
      default: "NO_COORDINATOR",
      index: true,
    },
    isActive: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, versionKey: false }
);

DepartmentSchema.index({ code: 1 }, { unique: true });

DepartmentSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const Department =
  mongoose.models.Department || mongoose.model("Department", DepartmentSchema);

export default Department;
