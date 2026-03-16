export class IdentityController {
  constructor({ authService }) {
    this.authService = authService;
    this.login = this.login.bind(this);
    this.logout = this.logout.bind(this);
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
}

    
