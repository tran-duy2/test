import { academicYearRepo as defaultAcademicYearRepo } from "./academic-year.repo.js";
import { AppError } from "../../shared/errors/app-error.js";
import { ERROR_CODES } from "../../shared/errors/error-codes.js";

function normalizeReferenceDate(now) {
  const parsedDate = now instanceof Date ? new Date(now.getTime()) : new Date(now);

  if (Number.isNaN(parsedDate.getTime())) {
    throw AppError.badRequest("Thoi diem kiem tra khong hop le.", { now }, "INVALID_REFERENCE_DATE");
  }

  return parsedDate;
}
function ensureValidDateField(value, field, context = {}) {
  if (value === undefined || value === null) {
    throw new AppError(
      `Academic year chua cau hinh ${field}.`,
      422,
      ERROR_CODES.CLOSURE_CONFIG_MISSING,
      context
    );
  }

  const parsedDate = value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError(
      `Academic year co ${field} khong hop le.`,
      422,
      ERROR_CODES.CLOSURE_CONFIG_MISSING,
      context
    );
  }

  return parsedDate;
}

function ensureAcademicYearIsActive(academicYear, { message, details, code } = {}) {
  if (academicYear?.isActive !== false) {
    return;
  }

  throw AppError.conflict(
    message || "Academic year nay dang INACTIVE, khong cho phep thuc hien thao tac.",
    {
      academicYearId: String(academicYear?._id ?? academicYear?.id ?? ""),
      isActive: false,
      ...(details || {}),
    },
    code || ERROR_CODES.ACADEMIC_YEAR_INACTIVE
  );
}

export class ClosureService {
  constructor({ academicYearRepo = defaultAcademicYearRepo } = {}) {
    this.academicYearRepo = academicYearRepo;
  }

    async getAcademicYearByIdOrThrow(academicYearId) {
    const academicYear = await this.academicYearRepo.findById(academicYearId);

    if (!academicYear) {
      throw AppError.notFound("Khong tim thay academic year.", { id: academicYearId }, "ACADEMIC_YEAR_NOT_FOUND");
    }

    return academicYear;
  }

  async getActiveAcademicYearOrThrow() {
    const activeAcademicYear = await this.academicYearRepo.findActiveYear();

    if (!activeAcademicYear) {
      throw AppError.conflict(
        "Chua cau hinh academic year dang hoat dong.",
        null,
        "NO_ACTIVE_ACADEMIC_YEAR"
      );
    }

    return activeAcademicYear;
  }

  async ensureAcademicYearActiveOrThrow(academicYearId, options = {}) {
    const academicYear = await this.getAcademicYearByIdOrThrow(academicYearId);
    ensureAcademicYearIsActive(academicYear, options);
    return academicYear;
  }

  async isIdeaSubmissionOpen(now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const activeAcademicYear = await this.getActiveAcademicYearOrThrow();
    const finalClosureDate = ensureValidDateField(activeAcademicYear.finalClosureDate, "finalClosureDate", {
      academicYearId: String(activeAcademicYear._id),
      
    });
     return referenceDate.getTime() <= finalClosureDate.getTime();
  }
   async getCommentWindowForAcademicYearOrThrow(academicYearId) {
    const academicYear = await this.getAcademicYearByIdOrThrow(academicYearId);

    return {
      academicYearId: String(academicYear._id),
      closureDate: ensureValidDateField(academicYear.closureDate, "closureDate", {
        academicYearId: String(academicYear._id),
      }),
      finalClosureDate: ensureValidDateField(academicYear.finalClosureDate, "finalClosureDate", {
        academicYearId: String(academicYear._id),
      }),
    };
  }

  async isCommentOpen(now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const activeAcademicYear = await this.getActiveAcademicYearOrThrow();

    return referenceDate.getTime() <= activeAcademicYear.finalClosureDate.getTime();
  }

    async isCommentOpenForAcademicYear(academicYearId, now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
        const commentWindow = await this.getCommentWindowForAcademicYearOrThrow(academicYearId);

        return referenceDate.getTime() <= commentWindow.finalClosureDate.getTime();
  }

  async isExportAllowed(now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const activeAcademicYear = await this.getActiveAcademicYearOrThrow();

    return referenceDate.getTime() > activeAcademicYear.finalClosureDate.getTime();
  }

  async isExportAllowedForAcademicYear(academicYearId, now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const commentWindow = await this.getCommentWindowForAcademicYearOrThrow(academicYearId);
    return referenceDate.getTime() > commentWindow.finalClosureDate.getTime();
  }
}
