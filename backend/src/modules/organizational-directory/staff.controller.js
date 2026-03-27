export class StaffController {
  constructor({ staffService }) {
    this.staffService = staffService;
    this.list = this.list.bind(this);
    this.getById = this.getById.bind(this);
    this.create = this.create.bind(this);
    this.update = this.update.bind(this);
    this.setStatus = this.setStatus.bind(this);
    this.importBulk = this.importBulk.bind(this);
  }

  async list(req, res, next) {
    try {
      const result = await this.staffService.listStaff(req.query || {});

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
      const staff = await this.staffService.getStaffDetail(req.params.id);

      return res.status(200).json({
        data: staff,
      });
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const staff = await this.staffService.createStaff(req.body || {});

      return res.status(201).json({
        data: staff,
      });
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const staff = await this.staffService.updateStaff(req.params.id, req.body || {});

      return res.status(200).json({
        data: staff,
      });
    } catch (err) {
      return next(err);
    }
  }

  async setStatus(req, res, next) {
    try {
      const staff = await this.staffService.setStaffStatus(req.params.id, req.body?.status);

      return res.status(200).json({
        data: staff,
      });
    } catch (err) {
      return next(err);
    }
  }

  async importBulk(req, res, next) {
    try {
      const result = await this.staffService.importStaff(req.body?.items || []);
      return res.status(200).json({ data: result });
    } catch (err) {
      return next(err);
    }
  }
}