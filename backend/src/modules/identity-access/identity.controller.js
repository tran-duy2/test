export class IdentityController {
  constructor({ authService }) {
    this.authService = authService;
    this.login = this.login.bind(this);
    this.logout = this.logout.bind(this);
    this.register = this.register.bind(this);
    this.forgotPassword = this.forgotPassword.bind(this);
    this.resetPassword = this.resetPassword.bind(this);
    this.getMe = this.getMe.bind(this);
    this.updateMe = this.updateMe.bind(this);
  }

  async login(req, res) {
    try {
      const { email, password } = req.body || {};

      if (!email || !password) {
        return res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Thiếu email hoặc mật khẩu." },
        });
      }

      const result = await this.authService.login(email, password);
      return res.status(200).json(result);
    } catch (err) {
      if (err.message === "INVALID_CREDENTIALS") {
        return res.status(401).json({
          error: { code: "AUTH_INVALID_CREDENTIALS", message: "Email hoặc mật khẩu không đúng." },
        });
      }
      if (err.message === "ACCOUNT_DISABLED") {
        return res.status(403).json({
          error: { code: "AUTH_ACCOUNT_DISABLED", message: "Tài khoản bị vô hiệu hóa." },
        });
      }
      return res.status(500).json({
        error: { code: "INTERNAL_ERROR", message: "Lỗi hệ thống." },
      });
    }
  }

  async logout(req, res) {
    const logoutAudit = {
      event: "AUTH_LOGOUT",
      userId: req.user?.userId ?? null,
      timestamp: new Date().toISOString(),
      ip: req.ip,
      userAgent: req.get("user-agent") || null,
    };

    console.info("Logout audit", logoutAudit);

    return res.status(200).json({
      message: "Dang xuat thanh cong.",
    });
  }

  async register(req, res, next) {
    try {
      const result = await this.authService.register(req.body || {});
      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      await this.authService.requestPasswordReset(req.body?.email);
      return res.status(200).json({ data: { accepted: true } });
    } catch (err) {
      return next(err);
    }
  }

  async resetPassword(req, res, next) {
    try {
      await this.authService.resetPassword(req.body?.token, req.body?.newPassword);
      return res.status(200).json({ data: { updated: true } });
    } catch (err) {
      return next(err);
    }
  }

  async getMe(req, res, next) {
    try {
      const actorId = req.user?.id ?? req.user?.userId;
      const data = await this.authService.getProfile(actorId);
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async updateMe(req, res, next) {
    try {
      const actorId = req.user?.id ?? req.user?.userId;
      const data = await this.authService.updateProfile(actorId, req.body || {});
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }
}