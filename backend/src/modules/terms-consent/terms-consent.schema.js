import mongoose from "mongoose";

const TermsConsentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true, unique: true, index: true },
    acceptedAt: { type: Date, required: true },
    version: { type: String, required: true, default: "v1", trim: true },
    ip: { type: String, default: null, trim: true },
    userAgent: { type: String, default: null, trim: true },
  },
  { timestamps: true, versionKey: false }
);

TermsConsentSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

const TermsConsent =
  mongoose.models.TermsConsent || mongoose.model("TermsConsent", TermsConsentSchema);

export default TermsConsent;