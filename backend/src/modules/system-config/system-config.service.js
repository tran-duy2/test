import { AppError } from "../../shared/errors/app-error.js";
import { systemConfigRepo as defaultSystemConfigRepo } from "./system-config.repo.js";

function normalizeBoolean(value, field) {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value === "boolean") {
    return value;
  }
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  throw AppError.badRequest(`Truong ${field} phai la boolean.`, { field, value }, "VALIDATION_ERROR");
}

function normalizePositiveInteger(value, field, { min, max } = {}) {
  if (value === undefined) {
    return undefined;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) {
    throw AppError.badRequest(`Truong ${field} phai la so nguyen.`, { field, value }, "VALIDATION_ERROR");
  }
  if (min !== undefined && parsed < min) {
    throw AppError.badRequest(`Truong ${field} phai >= ${min}.`, { field, value }, "VALIDATION_ERROR");
  }
  if (max !== undefined && parsed > max) {
    throw AppError.badRequest(`Truong ${field} phai <= ${max}.`, { field, value }, "VALIDATION_ERROR");
  }
  return parsed;
}

function normalizeString(value, field) {
  if (value === undefined) {
    return undefined;
  }
  const normalized = String(value).trim();
  if (!normalized) {
    throw AppError.badRequest(`Truong ${field} khong duoc de trong.`, { field }, "VALIDATION_ERROR");
  }
  return normalized;
}

export class SystemConfigService {
  constructor({ systemConfigRepo = defaultSystemConfigRepo } = {}) {
    this.systemConfigRepo = systemConfigRepo;
  }

  async getConfig() {
    return this.systemConfigRepo.getOrCreateDefault();
  }

  async updateConfig(patch = {}) {
    const normalizedPatch = {};
    const siteName = normalizeString(patch.siteName, "siteName");
    const defaultLocale = normalizeString(patch.defaultLocale, "defaultLocale");
    const allowSelfRegistration = normalizeBoolean(patch.allowSelfRegistration, "allowSelfRegistration");
    const maintenanceMode = normalizeBoolean(patch.maintenanceMode, "maintenanceMode");
    const maxUploadFiles = normalizePositiveInteger(patch.maxUploadFiles, "maxUploadFiles", { min: 1, max: 20 });
    const maxFileSizeMb = normalizePositiveInteger(patch.maxFileSizeMb, "maxFileSizeMb", { min: 1, max: 100 });

    if (siteName !== undefined) normalizedPatch.siteName = siteName;
    if (defaultLocale !== undefined) normalizedPatch.defaultLocale = defaultLocale;
    if (allowSelfRegistration !== undefined) normalizedPatch.allowSelfRegistration = allowSelfRegistration;
    if (maintenanceMode !== undefined) normalizedPatch.maintenanceMode = maintenanceMode;
    if (maxUploadFiles !== undefined) normalizedPatch.maxUploadFiles = maxUploadFiles;
    if (maxFileSizeMb !== undefined) normalizedPatch.maxFileSizeMb = maxFileSizeMb;

    if (Object.keys(normalizedPatch).length === 0) {
      throw AppError.badRequest("Khong co truong nao de cap nhat.", null, "EMPTY_UPDATE_PAYLOAD");
    }

    return this.systemConfigRepo.updateDefault(normalizedPatch);
  }
}
