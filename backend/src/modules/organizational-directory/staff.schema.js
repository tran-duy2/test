import mongoose from "mongoose";

const StaffSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    displayName: { type: String, trim: true },
    role: { type: String, required: true, enum: ["ADMIN", "QA_MANAGER", "QA_COORDINATOR", "STAFF"], index: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null, index: true },
    status: { type: String, enum: ["ACTIVE", "DISABLED"], default: "ACTIVE", index: true },
  },
  { timestamps: true, versionKey: false }
);

StaffSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.passwordHash;
    return ret;
  },
});

const Staff = mongoose.models.Staff || mongoose.model("Staff", StaffSchema);

export default Staff;
