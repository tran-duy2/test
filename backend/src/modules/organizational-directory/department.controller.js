export class DepartmentController {
  constructor({ departmentService }) {
    this.departmentService = departmentService;
    this.create = this.create.bind(this);
    this.list = this.list.bind(this);
    this.update = this.update.bind(this);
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
}