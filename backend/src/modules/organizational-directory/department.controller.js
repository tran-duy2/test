export class DepartmentController {
  constructor({ departmentService }) {
    this.departmentService = departmentService;
    this.getById = this.getById.bind(this);
    this.create = this.create.bind(this);
    this.list = this.list.bind(this);
    this.update = this.update.bind(this);
    this.deactivate = this.deactivate.bind(this);
    this.activate = this.activate.bind(this);
    this.assignCoordinator = this.assignCoordinator.bind(this);
    this.remove = this.remove.bind(this);
    this.getIdeaStats = this.getIdeaStats.bind(this);
    this.getCategoryIdeaStats = this.getCategoryIdeaStats.bind(this);
    this.getTopIdeas = this.getTopIdeas.bind(this);
    this.getActivityChart = this.getActivityChart.bind(this);
    this.getUserContributions = this.getUserContributions.bind(this);
  }

  async getById(req, res, next) {
    try {
      const department = await this.departmentService.getDepartment(req.params.id);

      return res.status(200).json({
        data: department,
      });
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const department = await this.departmentService.createDepartment(req.body || {});

      return res.status(201).json({
        data: department,
      });
    } catch (err) {
      return next(err);
    }
  }

  async list(req, res, next) {
    try {
      const result = await this.departmentService.listDepartments(req.query || {});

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

  async update(req, res, next) {
    try {
      const department = await this.departmentService.updateDepartment(req.params.id, req.body || {});

      return res.status(200).json({
        data: department,
      });
    } catch (err) {
      return next(err);
    }
  }

  async deactivate(req, res, next) {
    try {
      const department = await this.departmentService.deactivateDepartment(req.params.id);

      return res.status(200).json({
        data: department,
      });
    } catch (err) {
      return next(err);
    }
  }

  async activate(req, res, next) {
    try {
      const department = await this.departmentService.activateDepartment(req.params.id);

      return res.status(200).json({
        data: department,
      });
    } catch (err) {
      return next(err);
    }
  }

  async assignCoordinator(req, res, next) {
    try {
      const staffId = req.body?.staffId ?? null;
      const result = await this.departmentService.assignCoordinator(req.params.id, staffId);

      return res.status(200).json({
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await this.departmentService.deleteDepartment(req.params.id);

      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }

  async getIdeaStats(req, res, next) {
    try {
      const data = await this.departmentService.getIdeaStatistics(req.query || {});
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async getCategoryIdeaStats(req, res, next) {
    try {
      const data = await this.departmentService.getCategoryIdeaStatistics(req.query || {});
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async getTopIdeas(req, res, next) {
    try {
      const data = await this.departmentService.getTopIdeas(req.query || {});
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async getActivityChart(req, res, next) {
    try {
      const data = await this.departmentService.getActivityChart(req.query || {});
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async getUserContributions(req, res, next) {
    try {
      const data = await this.departmentService.getUserContributions(req.query || {});
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }
}
