import { academicYearRepo as defaultAcademicYearRepo } from "./academic-year.repo.js";
import { AppError } from "../../shared/errors/app-error.js";

function normalizeReferenceDate(now) {
  const parsedDate = now instanceof Date ? new Date(now.getTime()) : new Date(now);

  if (Number.isNaN(parsedDate.getTime())) {
    throw AppError.badRequest("Thoi diem kiem tra khong hop le.", { now }, "INVALID_REFERENCE_DATE");
  }

  return parsedDate;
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

  async isIdeaSubmissionOpen(now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const activeAcademicYear = await this.getActiveAcademicYearOrThrow();

    return referenceDate.getTime() <= activeAcademicYear.closureDate.getTime();
  }

  async isCommentOpen(now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const activeAcademicYear = await this.getActiveAcademicYearOrThrow();

    return referenceDate.getTime() <= activeAcademicYear.finalClosureDate.getTime();
  }

    async isCommentOpenForAcademicYear(academicYearId, now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const academicYear = await this.getAcademicYearByIdOrThrow(academicYearId);

    return referenceDate.getTime() <= academicYear.finalClosureDate.getTime();
  }

  async isExportAllowed(now = new Date()) {
    const referenceDate = normalizeReferenceDate(now);
    const activeAcademicYear = await this.getActiveAcademicYearOrThrow();

    return referenceDate.getTime() > activeAcademicYear.finalClosureDate.getTime();
  }
}