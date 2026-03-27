import fs from "fs/promises";
import { createReadStream } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const backendRootDirectory = path.resolve(currentDirectory, "../../..");
const uploadRootDirectory = path.join(backendRootDirectory, "uploads");
const uploadTmpDirectory = path.join(uploadRootDirectory, "tmp");
const ideaUploadsDirectory = path.join(uploadRootDirectory, "ideas");
const storageDriver = String(process.env.STORAGE_DRIVER || "local").trim().toLowerCase();
const isS3Driver = storageDriver === "s3";
const s3Bucket = String(process.env.AWS_S3_BUCKET || "").trim();
const s3Prefix = String(process.env.AWS_S3_PREFIX || "ideas").trim().replace(/^\/+|\/+$/g, "");
const s3Region = String(process.env.AWS_REGION || "").trim();
const s3Endpoint = String(process.env.AWS_S3_ENDPOINT || "").trim();
const s3ForcePathStyle = String(process.env.AWS_S3_FORCE_PATH_STYLE || "false").trim() === "true";

let s3Client;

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

function getS3Client() {
  if (!isS3Driver) {
    return null;
  }

  if (!s3Bucket || !s3Region) {
    throw new Error("Missing AWS_S3_BUCKET or AWS_REGION for S3 storage driver.");
  }

  if (!s3Client) {
    s3Client = new S3Client({
      region: s3Region,
      endpoint: s3Endpoint || undefined,
      forcePathStyle: s3ForcePathStyle,
    });
  }

  return s3Client;
}

function buildS3ObjectKey({ ideaId, filename }) {
  const safeFilename = String(filename || "").replace(/^\/+/, "");
  return `${s3Prefix}/${String(ideaId)}/${safeFilename}`;
}

function toS3StoragePath(objectKey) {
  return `s3://${s3Bucket}/${String(objectKey).replace(/^\/+/, "")}`;
}

function parseS3StoragePath(storagePath) {
  const value = String(storagePath || "").trim();
  if (!value.startsWith("s3://")) {
    return null;
  }

  const withoutProtocol = value.slice("s3://".length);
  const slashIndex = withoutProtocol.indexOf("/");
  if (slashIndex <= 0) {
    return null;
  }

  return {
    bucket: withoutProtocol.slice(0, slashIndex),
    key: withoutProtocol.slice(slashIndex + 1),
  };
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

  if (isS3Driver) {
    const client = getS3Client();
    const movedFiles = [];

    try {
      for (const file of files) {
        const objectKey = buildS3ObjectKey({ ideaId, filename: file.filename });
        const content = await fs.readFile(file.path);
        await client.send(
          new PutObjectCommand({
            Bucket: s3Bucket,
            Key: objectKey,
            Body: content,
            ContentType: file.mimetype,
          })
        );
        await fs.unlink(file.path).catch(() => {});

        movedFiles.push({
          ...file,
          storagePath: toS3StoragePath(objectKey),
        });
      }
    } catch (error) {
      error.movedFiles = movedFiles;
      throw error;
    }

    return movedFiles;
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
    const s3Meta = parseS3StoragePath(file?.storagePath ?? file);
    if (s3Meta) {
      const client = getS3Client();
      try {
        await client.send(new DeleteObjectCommand({ Bucket: s3Meta.bucket, Key: s3Meta.key }));
      } catch {
        // ignore S3 cleanup failures in best-effort cleanup paths
      }
      continue;
    }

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

async function resolveDownloadSource(storagePath) {
  const s3Meta = parseS3StoragePath(storagePath);
  if (s3Meta) {
    const client = getS3Client();
    const response = await client.send(
      new GetObjectCommand({
        Bucket: s3Meta.bucket,
        Key: s3Meta.key,
      })
    );
    if (!response?.Body) {
      return null;
    }
    return {
      driver: "s3",
      stream: response.Body,
      contentLength: Number(response.ContentLength ?? 0),
    };
  }

  const filePath = resolveAbsolutePath(storagePath);
  if (!filePath) {
    return null;
  }
  return {
    driver: "local",
    filePath,
    stream: createReadStream(filePath),
  };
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
  driver: isS3Driver ? "s3" : "local",
  uploadTmpDirectory,
  ensureDirectoryExists,
  moveFilesToIdeaDirectory,
  buildAttachmentRecords,
  deleteUploadedFiles,
  resolveAbsolutePath,
  resolveDownloadSource,
  deleteDirectoryIfEmpty,
};