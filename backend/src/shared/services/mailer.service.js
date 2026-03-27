import nodemailer from "nodemailer";

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === null) {
    return fallback;
  }

  return String(value).trim().toLowerCase() === "true";
}

export class MailerService {
  constructor({
    from = process.env.MAIL_FROM || "UniIdeas <no-reply@uniideas.local>",
    host = process.env.SMTP_HOST,
    port = Number(process.env.SMTP_PORT || 587),
    user = process.env.SMTP_USER,
    pass = process.env.SMTP_PASS,
    secure = parseBoolean(process.env.SMTP_SECURE, false),
  } = {}) {
    this.from = from;
    this.enabled = Boolean(host);
    this.transporter = this.enabled
      ? nodemailer.createTransport({
          host,
          port,
          secure,
          auth: user && pass ? { user, pass } : undefined,
        })
      : null;
  }

  async sendMail({ to, subject, text, html }) {
    if (!to) {
      return { sent: false, reason: "missing_to" };
    }

    if (!this.enabled || !this.transporter) {
      console.info("[MAIL_DISABLED]", { to, subject });
      return { sent: false, reason: "mailer_disabled" };
    }

    await this.transporter.sendMail({
      from: this.from,
      to,
      subject,
      text,
      html,
    });

    return { sent: true };
  }
}

