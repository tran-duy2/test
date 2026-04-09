export class SystemConfigController {
  constructor({ systemConfigService }) {
    this.systemConfigService = systemConfigService;
    this.get = this.get.bind(this);
    this.update = this.update.bind(this);
  }

  async get(_req, res, next) {
    try {
      const data = await this.systemConfigService.getConfig();
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await this.systemConfigService.updateConfig(req.body || {});
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }
}
