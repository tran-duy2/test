import TermsConsent from "./terms-consent.schema.js";

async function findByUserId(userId) {
  return TermsConsent.findOne({ userId });
}

async function upsertConsent({ userId, version, acceptedAt, ip = null, userAgent = null }) {
  return TermsConsent.findOneAndUpdate(
    { userId },
    {
      $set: {
        version,
        acceptedAt,
        ip,
        userAgent,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );
}

export const termsConsentRepo = {
  findByUserId,
  upsertConsent,
};