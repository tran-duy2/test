constructor({ exportService }) {
    this.exportService = exportService;
    this.exportAcademicYearIdeasCsv = this.exportAcademicYearIdeasCsv.bind(this);
    this.exportAcademicYearDocumentsZip = this.exportAcademicYearDocumentsZip.bind(this);
  }

 
  async exportAcademicYearDocumentsZip(req, res, next) {
    try {
      const { academicYearId } = req.params;
      const { filename, buffer } = await this.exportService.exportAcademicYearDocumentsZip(
        academicYearId
      );

      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

      return res.status(200).send(buffer);
    } catch (err) {
      return next(err);
    }
  }

