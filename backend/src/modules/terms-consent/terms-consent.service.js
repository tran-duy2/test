import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { termsConsentRepo as defaultTermsConsentRepo } from "./terms-consent.repo.js";

const DEFAULT_TERMS_VERSION = "v1";
const SUPPORTED_TERMS_VERSIONS = new Set([DEFAULT_TERMS_VERSION]);

function normalizeActorId(userId) {
  const normalizedUserId = String(userId ?? "").trim();

  if (!normalizedUserId) {
    throw AppError.unauthorized("Ban chua dang nhap.", null, "AUTH_UNAUTHORIZED");
  }

  if (!mongoose.isValidObjectId(normalizedUserId)) {
    throw AppError.unauthorized("Thong tin nguoi dung khong hop le.", { userId }, "AUTH_UNAUTHORIZED");
  }

  return normalizedUserId;
}

function normalizeVersion(version) {
  const normalizedVersion = String(version ?? DEFAULT_TERMS_VERSION).trim() || DEFAULT_TERMS_VERSION;

  if (!SUPPORTED_TERMS_VERSIONS.has(normalizedVersion)) {
    throw AppError.badRequest(
      "Phien ban dieu khoan khong hop le.",
      { version: normalizedVersion },
      "INVALID_TERMS_VERSION"
    );
  }

  return normalizedVersion;
}

export class TermsConsentService {
  constructor({ termsConsentRepo = defaultTermsConsentRepo } = {}) {
    this.termsConsentRepo = termsConsentRepo;
  }

  async hasConsented(userId, requiredVersion = DEFAULT_TERMS_VERSION) {
    const normalizedUserId = normalizeActorId(userId);
    const normalizedRequiredVersion = normalizeVersion(requiredVersion);
    const consent = await this.termsConsentRepo.findByUserId(normalizedUserId);

    return Boolean(consent && consent.version === normalizedRequiredVersion);
  }

  async getConsentStatus(userId, requiredVersion = DEFAULT_TERMS_VERSION) {
    const normalizedUserId = normalizeActorId(userId);
    const normalizedRequiredVersion = normalizeVersion(requiredVersion);
    const consent = await this.termsConsentRepo.findByUserId(normalizedUserId);

    return {
      hasConsented: Boolean(consent && consent.version === normalizedRequiredVersion),
      acceptedAt: consent?.acceptedAt ?? null,
      version: consent?.version ?? null,
    };
  }

  async acceptTerms(userId, { version, ip = null, userAgent = null } = {}) {
    const normalizedUserId = normalizeActorId(userId);
    const normalizedVersion = normalizeVersion(version);
    const acceptedAt = new Date();
    const consent = await this.termsConsentRepo.upsertConsent({
      userId: normalizedUserId,
      version: normalizedVersion,
      acceptedAt,
      ip,
      userAgent,
    });

    return {
      success: true,
      acceptedAt: consent?.acceptedAt ?? acceptedAt,
      version: consent?.version ?? normalizedVersion,
    };
  }
}

export { DEFAULT_TERMS_VERSION, SUPPORTED_TERMS_VERSIONS };