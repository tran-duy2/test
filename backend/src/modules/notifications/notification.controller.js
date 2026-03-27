export class NotificationController {
  constructor({ notificationService }) {
    this.notificationService = notificationService;
    this.listMine = this.listMine.bind(this);
    this.getUnreadCount = this.getUnreadCount.bind(this);
    this.markRead = this.markRead.bind(this);
    this.markAllRead = this.markAllRead.bind(this);
    this.sendSystemEvent = this.sendSystemEvent.bind(this);
  }

  async listMine(req, res, next) {
    try {
      const result = await this.notificationService.listMyNotifications(req.query || {}, req.user ?? null);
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

  async getUnreadCount(req, res, next) {
    try {
      const result = await this.notificationService.getUnreadCount(req.user ?? null);
      return res.status(200).json({ data: result });
    } catch (err) {
      return next(err);
    }
  }

  async markRead(req, res, next) {
    try {
      const updated = await this.notificationService.markRead(req.params.id, req.user ?? null);
      return res.status(200).json({ data: updated });
    } catch (err) {
      return next(err);
    }
  }

  async markAllRead(req, res, next) {
    try {
      const result = await this.notificationService.markAllRead(req.user ?? null);
      return res.status(200).json({ data: result });
    } catch (err) {
      return next(err);
    }
  }

  async sendSystemEvent(req, res, next) {
    try {
      const created = await this.notificationService.sendSystemEvent(req.body || {});
      return res.status(201).json({ data: created });
    } catch (err) {
      return next(err);
    }
  }
}
