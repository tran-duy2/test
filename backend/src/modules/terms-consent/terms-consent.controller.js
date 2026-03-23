export class TermsConsentController {
  constructor({ termsConsentService }) {
    this.termsConsentService = termsConsentService;
    this.status = this.status.bind(this);
    this.accept = this.accept.bind(this);
  }

  async status(req, res, next) {
    try {
      const actorId = req.user?.id ?? req.user?.userId ?? null;
      const status = await this.termsConsentService.getConsentStatus(actorId);

      return res.status(200).json({
        data: status,
      });
    } catch (err) {
      return next(err);
    }
  }

  async accept(req, res, next) {
    try {
      const actorId = req.user?.id ?? req.user?.userId ?? null;
      const version = req.body?.version;
      const ip = req.ip ?? req.socket?.remoteAddress ?? null;
      const userAgent = req.get("user-agent") || null;
      const result = await this.termsConsentService.acceptTerms(actorId, {
        version,
        ip,
        userAgent,
      });

      return res.status(200).json({
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }
}