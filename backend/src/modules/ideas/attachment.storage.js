import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const backendRootDirectory = path.resolve(currentDirectory, "../../..");
const uploadRootDirectory = path.join(backendRootDirectory, "uploads");
const uploadTmpDirectory = path.join(uploadRootDirectory, "tmp");
const ideaUploadsDirectory = path.join(uploadRootDirectory, "ideas");

async function ensureDirectoryExists(directoryPath) {
  await fs.mkdir(directoryPath, { recursive: true });
}

function toRelativeStoragePath(filePath) {
  return path.relative(backendRootDirectory, filePath).split(path.sep).join("/");
}

function toFileSystemPath(file) {
  if (!file) {
    return null;
  }

  if (typeof file === "string") {
    return file;
  }

  return file.destinationPath ?? file.path ?? null;
}

function getIdeaDirectory(ideaId) {
  return path.join(ideaUploadsDirectory, String(ideaId));
}

function resolveAbsolutePath(storagePath) {
  if (!storagePath) {
    return null;
  }

  const normalizedStoragePath = String(storagePath).split("/").join(path.sep);
  const resolvedPath = path.resolve(backendRootDirectory, normalizedStoragePath);
  const relativePath = path.relative(backendRootDirectory, resolvedPath);

  if (
    !relativePath ||
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    return null;
  }

  return resolvedPath;
}

async function moveFilesToIdeaDirectory(files = [], ideaId) {
  if (!Array.isArray(files) || files.length === 0) {
    return [];
  }

  const ideaDirectory = getIdeaDirectory(ideaId);
  await ensureDirectoryExists(ideaDirectory);

  const movedFiles = [];

  try {
    for (const file of files) {
      const targetPath = path.join(ideaDirectory, file.filename);
      await fs.rename(file.path, targetPath);

      movedFiles.push({
        ...file,
        destinationPath: targetPath,
        directoryPath: ideaDirectory,
        storagePath: toRelativeStoragePath(targetPath),
      });
    }
  } catch (error) {
    error.movedFiles = movedFiles;
    throw error;
  }

  return movedFiles;
}

function buildAttachmentRecords(files = [], { ideaId, uploaderId }) {
  return files.map((file) => ({
    ideaId,
    uploaderId,
    originalName: file.originalname,
    storedName: file.filename,
    storagePath: file.storagePath ?? toRelativeStoragePath(file.destinationPath ?? file.path),
    mimeType: file.mimetype,
    sizeBytes: file.size,
  }));
}

async function deleteUploadedFiles(files = []) {
  if (!Array.isArray(files) || files.length === 0) {
    return;
  }

  for (const file of files) {
    const filePath = toFileSystemPath(file);

    if (!filePath) {
      continue;
    }

    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }
    }
  }
}

async function deleteDirectoryIfEmpty(directoryPath) {
  if (!directoryPath) {
    return;
  }

  try {
    const remainingEntries = await fs.readdir(directoryPath);

    if (remainingEntries.length === 0) {
      await fs.rmdir(directoryPath);
    }
  } catch (error) {
    if (!["ENOENT", "ENOTEMPTY"].includes(error?.code)) {
      throw error;
    }
  }
}

export const attachmentStorage = {
  uploadTmpDirectory,
  ensureDirectoryExists,
  moveFilesToIdeaDirectory,
  buildAttachmentRecords,
  deleteUploadedFiles,
    resolveAbsolutePath,
  deleteDirectoryIfEmpty,
};