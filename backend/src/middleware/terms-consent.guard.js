import { AppError } from "../shared/errors/app-error.js";
import { ERROR_CODES } from "../shared/errors/error-codes.js";

function createTermsConsentGuard({ termsConsentService, requiredVersion = "v1" } = {}) {
  if (!termsConsentService) {
    throw new TypeError("termsConsentService is required");
  }

  return async (req, _res, next) => {
    try {
      const actorId = req.user?.id ?? req.user?.userId ?? null;
      const hasConsented = await termsConsentService.hasConsented(actorId, requiredVersion);

      if (!hasConsented) {
        return next(
          new AppError(
            "Ban phai dong y dieu khoan truoc khi nop y tuong.",
            412,
            ERROR_CODES.TERMS_NOT_ACCEPTED,
            { requiredVersion }
          )
        );
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export { createTermsConsentGuard };