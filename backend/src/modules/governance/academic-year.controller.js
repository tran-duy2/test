import { AppError } from "../../shared/errors/app-error.js";

export class AcademicYearController {
  constructor({ academicYearService }) {
    this.academicYearService = academicYearService;
    this.create = this.create.bind(this);
    this.list = this.list.bind(this);
    this.getById = this.getById.bind(this);
    this.update = this.update.bind(this);
    this.activate = this.activate.bind(this);
    this.getActive = this.getActive.bind(this);
  }

  async create(req, res, next) {
    try {
      const academicYear = await this.academicYearService.createAcademicYear(req.body || {});

      return res.status(201).json({
        data: academicYear,
      });
    } catch (err) {
      return next(err);
    }
  }

  async list(req, res, next) {
    try {
      const result = await this.academicYearService.listAcademicYears(req.query || {});

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async getById(req, res, next) {
    try {
      const academicYear = await this.academicYearService.getAcademicYear(req.params.id);

      return res.status(200).json({
        data: academicYear,
      });
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const academicYear = await this.academicYearService.updateAcademicYear(req.params.id, req.body || {});

      return res.status(200).json({
        data: academicYear,
      });
    } catch (err) {
      return next(err);
    }
  }

  async activate(req, res, next) {
    try {
      const academicYear = await this.academicYearService.setActiveAcademicYear(req.params.id);

      return res.status(200).json({
        data: academicYear,
      });
    } catch (err) {
      return next(err);
    }
  }

  async getActive(_req, res, next) {
    try {
      const academicYear = await this.academicYearService.getActiveAcademicYear();

      if (!academicYear) {
        throw AppError.conflict(
          "Chua cau hinh academic year dang hoat dong.",
          null,
          "NO_ACTIVE_ACADEMIC_YEAR"
        );
      }

      return res.status(200).json({
        data: academicYear,
      });
    } catch (err) {
      return next(err);
    }
  }
}