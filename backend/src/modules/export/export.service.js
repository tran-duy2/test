import fs from "fs";
import path from "path";
import AdmZip from "adm-zip";
import mongoose from "mongoose";
import { AppError } from "../../shared/errors/app-error.js";
import { ERROR_CODES } from "../../shared/errors/error-codes.js";
import { ideaRepo as defaultIdeaRepo } from "../ideas/idea.repo.fixed.js";
import { commentRepo as defaultCommentRepo } from "../ideas/comment.repo.js";
import { voteRepo as defaultVoteRepo } from "../ideas/vote.repo.js";
import { attachmentRepo as defaultAttachmentRepo } from "../ideas/attachment.repo.js";
import { attachmentStorage as defaultAttachmentStorage } from "../ideas/attachment.storage.js";
import { academicYearRepo as defaultAcademicYearRepo } from "../governance/academic-year.repo.js";
import { ClosureService } from "../governance/closure.service.js";
import { CsvService } from "./csv.service.js";

function sanitizeZipEntryName(name) {
  const sanitized = path
    .basename(String(name ?? ""))
    .replace(/[\\/:*?"<>|]+/g, "-")
    .trim();

  return sanitized || "attachment";
}

export class ExportService {
  constructor({
    ideaRepo = defaultIdeaRepo,
    commentRepo = defaultCommentRepo,
    voteRepo = defaultVoteRepo,
    attachmentRepo = defaultAttachmentRepo,
    attachmentStorage = defaultAttachmentStorage,
    academicYearRepo = defaultAcademicYearRepo,
    closureService = new ClosureService(),
    csvService = new CsvService(),
  } = {}) {
    this.ideaRepo = ideaRepo;
    this.commentRepo = commentRepo;
    this.voteRepo = voteRepo;
    this.attachmentRepo = attachmentRepo;
    this.attachmentStorage = attachmentStorage;
    this.academicYearRepo = academicYearRepo;
    this.closureService = closureService;
    this.csvService = csvService;
@@ -210,4 +228,79 @@ export class ExportService {
      csv: this.csvService.generateCsv(rows, CSV_FIELDS),
    };
  }

  async exportAcademicYearDocumentsZip(academicYearId) {
    const normalizedAcademicYearId = normalizeAcademicYearId(academicYearId);
    const academicYear = await this.academicYearRepo.findById(normalizedAcademicYearId);

    if (!academicYear) {
      throw AppError.notFound(
        "Khong tim thay academic year.",
        { id: normalizedAcademicYearId },
        "ACADEMIC_YEAR_NOT_FOUND"
      );
    }

    const isExportAllowed = await this.closureService.isExportAllowedForAcademicYear(
      normalizedAcademicYearId
    );

    if (!isExportAllowed) {
      throw AppError.forbidden(
        "Chua den thoi diem export du lieu.",
        { academicYearId: normalizedAcademicYearId },
        ERROR_CODES.EXPORT_NOT_READY
      );
    }

    const ideas = await this.ideaRepo.findByAcademicYear(normalizedAcademicYearId);
    const ideaIds = ideas
      .map((idea) => extractIdentifier(idea?.id ?? idea?._id ?? idea))
      .filter(Boolean);
    const attachments =
      ideaIds.length > 0 ? await this.attachmentRepo.findByIdeaIds(ideaIds) : [];
    const zip = new AdmZip();
    const attachmentCountByIdeaId = new Map();

    for (const attachment of attachments) {
      const attachmentId = extractIdentifier(attachment?.id ?? attachment?._id);
      const ideaId = extractIdentifier(attachment?.ideaId);
      const filePath = this.attachmentStorage.resolveAbsolutePath(attachment?.storagePath);

      if (!filePath) {
        console.warn("Skipping attachment during ZIP export because storage path is invalid.", {
          academicYearId: normalizedAcademicYearId,
          attachmentId,
          ideaId,
          storagePath: attachment?.storagePath ?? null,
        });
        continue;
      }

      if (!fs.existsSync(filePath)) {
        console.warn("Skipping attachment during ZIP export because file is missing.", {
          academicYearId: normalizedAcademicYearId,
          attachmentId,
          ideaId,
          storagePath: attachment?.storagePath ?? null,
        });
        continue;
      }

      const nextAttachmentIndex = (attachmentCountByIdeaId.get(ideaId) ?? 0) + 1;
      attachmentCountByIdeaId.set(ideaId, nextAttachmentIndex);

      const zipFolderPath = `idea-${ideaId}`;
      const zipFileName = `${String(nextAttachmentIndex).padStart(2, "0")}-${sanitizeZipEntryName(
        attachment?.originalName
      )}`;

      zip.addLocalFile(filePath, zipFolderPath, zipFileName);
    }

    return {
      filename: `documents-export-${normalizedAcademicYearId}.zip`,
      buffer: zip.toBuffer(),
    };
  }