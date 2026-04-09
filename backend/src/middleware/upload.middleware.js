import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { AppError } from "../shared/errors/app-error.js";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
]);
const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".xls", ".xlsx", ".jpg", ".jpeg", ".png"]);

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const backendRootDirectory = path.resolve(currentDirectory, "../..");
const uploadTmpDirectory = path.join(backendRootDirectory, "uploads", "tmp");

async function ensureDirectoryExists(directoryPath) {
  await fs.mkdir(directoryPath, { recursive: true });
}

function sanitizeFilename(filename = "") {
  const normalized = path.basename(String(filename)).replace(/[^a-zA-Z0-9._-]+/g, "-");
  return normalized || "attachment";
}

function buildIdeaUploadMiddleware() {
  const storage = multer.diskStorage({
    destination(_req, _file, callback) {
      void ensureDirectoryExists(uploadTmpDirectory)
        .then(() => callback(null, uploadTmpDirectory))
        .catch((error) => callback(error));
    },
    filename(_req, file, callback) {
      const uniquePrefix = `${Date.now()}-${crypto.randomUUID()}`;
      callback(null, `${uniquePrefix}-${sanitizeFilename(file.originalname)}`);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: MAX_FILE_SIZE_BYTES,
      files: MAX_FILES,
    },
    fileFilter(_req, file, callback) {
      const extension = path.extname(String(file.originalname || "")).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(extension)) {
        callback(
          AppError.badRequest(
            "Phan mo rong tep khong duoc ho tro.",
            { extension, field: file.fieldname },
            "UNSUPPORTED_FILE_EXTENSION"
          )
        );
        return;
      }

      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        callback(
          AppError.badRequest(
            "Loai tep dinh kem khong duoc ho tro.",
            { mimeType: file.mimetype, field: file.fieldname },
            "UNSUPPORTED_FILE_TYPE"
          )
        );
        return;
      }

      callback(null, true);
    },
  }).array("files", MAX_FILES);
}

const ideaAttachmentUploadMiddleware = buildIdeaUploadMiddleware();

export {
  MAX_FILE_SIZE_BYTES,
  MAX_FILES,
  ideaAttachmentUploadMiddleware,
  uploadTmpDirectory,
};