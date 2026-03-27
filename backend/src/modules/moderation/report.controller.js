export class ReportController {
  constructor({ reportService }) {
    this.reportService = reportService;
    this.createIdeaReport = this.createIdeaReport.bind(this);
    this.createCommentReport = this.createCommentReport.bind(this);
    this.listReports = this.listReports.bind(this);
    this.resolveReport = this.resolveReport.bind(this);
  }

  async createIdeaReport(req, res, next) {
    try {
      const data = await this.reportService.reportIdea(req.params.id, req.body || {}, req.user ?? null);
      return res.status(201).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async createCommentReport(req, res, next) {
    try {
      const data = await this.reportService.reportComment(
        req.params.id,
        req.params.commentId,
        req.body || {},
        req.user ?? null
      );
      return res.status(201).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async listReports(req, res, next) {
    try {
      const result = await this.reportService.listReports(req.query || {});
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

  async resolveReport(req, res, next) {
    try {
      const data = await this.reportService.resolveReport(req.params.reportId, req.body || {}, req.user ?? null);
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }
}
