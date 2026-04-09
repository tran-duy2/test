export class ExportController {
  constructor({ exportService }) {
    this.exportService = exportService;
    this.exportAcademicYearIdeasCsv = this.exportAcademicYearIdeasCsv.bind(this);
    this.exportAcademicYearCommentsCsv = this.exportAcademicYearCommentsCsv.bind(this);
    this.exportAcademicYearUsersCsv = this.exportAcademicYearUsersCsv.bind(this);
    this.exportAcademicYearDocumentsZip = this.exportAcademicYearDocumentsZip.bind(this);
  }

  async exportAcademicYearIdeasCsv(req, res, next) {
    try {
      const { academicYearId } = req.params;
      const { filename, csv } = await this.exportService.exportAcademicYearIdeasCsv(academicYearId, req.user ?? null);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(csv);
    } catch (err) {
      return next(err);
    }
  }

  async exportAcademicYearCommentsCsv(req, res, next) {
    try {
      const { academicYearId } = req.params;
      const { filename, csv } = await this.exportService.exportAcademicYearCommentsCsv(academicYearId, req.user ?? null);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(csv);
    } catch (err) {
      return next(err);
    }
  }

  async exportAcademicYearUsersCsv(req, res, next) {
    try {
      const { academicYearId } = req.params;
      const { filename, csv } = await this.exportService.exportAcademicYearUsersCsv(academicYearId, req.user ?? null);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(csv);
    } catch (err) {
      return next(err);
    }
  }

  async exportAcademicYearDocumentsZip(req, res, next) {
    try {
      const { academicYearId } = req.params;
      const { filename, buffer } = await this.exportService.exportAcademicYearDocumentsZip(academicYearId, req.user ?? null);

      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(buffer);
    } catch (err) {
      return next(err);
    }
  }
}
