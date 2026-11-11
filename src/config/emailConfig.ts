/**
 * Official Email Configuration for Pardner Circle UK
 * 
 * Enforces admin@pardnercircleuk.com as the single, authoritative sender
 * across all transactional notifications, customer receipts, and system alerts.
 */

export const EMAIL_CONFIG = {
  EMAIL_FROM: 'admin@pardnercircleuk.com',
  SUPPORT_EMAIL: 'admin@pardnercircleuk.com',
  REPLY_TO: 'admin@pardnercircleuk.com',
  SENDER_NAME: 'Pardner Circle UK',
  FORMATTED_FROM: 'Pardner Circle UK <admin@pardnercircleuk.com>',
  OFFICIAL_DOMAIN: 'pardnercircleuk.com',
  HELPLINE_PHONE: '07303 022024',
} as const;

export interface TransactionalEmailWrapperOptions {
  title: string;
  preheader?: string;
  contentHtml: string;
  actionButton?: {
    label: string;
    url: string;
  };
  recipientName?: string;
}

/**
 * Wraps content in the unified, professional Pardner Circle UK transactional email template.
 * Guarantees standard headers (From, Reply-To), brand banner, security notices, and official footer.
 */
export function wrapTransactionalEmail(options: TransactionalEmailWrapperOptions): string {
  const { title, preheader = '', contentHtml, actionButton, recipientName } = options;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; color: #1e293b; }
    .email-container { max-width: 600px; margin: 24px auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
    .sender-badge { background-color: #064e3b; color: #ecfdf5; padding: 8px 16px; font-size: 11px; font-family: monospace; border-bottom: 1px solid #047857; display: flex; justify-content: space-between; align-items: center; }
    .header { background: linear-gradient(135deg, #064e3b 0%, #065f46 100%); color: #ffffff; padding: 28px 24px; text-align: center; }
    .brand-title { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .brand-subtitle { margin: 6px 0 0 0; font-size: 12px; color: #a7f3d0; text-transform: uppercase; letter-spacing: 1px; }
    .body { padding: 32px 28px; line-height: 1.6; font-size: 14px; color: #334155; }
    .greeting { font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 16px; }
    .button-container { text-align: center; margin: 28px 0; }
    .action-btn { background-color: #059669; color: #ffffff !important; font-weight: 700; padding: 12px 28px; text-decoration: none; border-radius: 8px; display: inline-block; box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25); font-size: 14px; }
    .meta-box { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; font-size: 12px; color: #475569; }
    .footer { background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 24px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.5; }
    .footer a { color: #059669; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Verified Sender Badge -->
    <div style="background-color: #f1f5f9; padding: 8px 16px; border-bottom: 1px solid #e2e8f0; font-size: 11px; color: #475569; font-family: monospace;">
      <strong>From:</strong> Pardner Circle UK &lt;admin@pardnercircleuk.com&gt; &nbsp;|&nbsp; <strong>Reply-To:</strong> admin@pardnercircleuk.com
    </div>

    <!-- Header Branding -->
    <div class="header">
      <h1 class="brand-title">Pardner Circle UK</h1>
      <p class="brand-subtitle">Traditional ROSCA • Modern Accountability • Verified Trust</p>
    </div>

    <!-- Main Content -->
    <div class="body">
      ${recipientName ? `<p class="greeting">Hello ${recipientName},</p>` : ''}
      ${contentHtml}

      ${actionButton ? `
        <div class="button-container">
          <a href="${actionButton.url}" class="action-btn" target="_blank" rel="noopener noreferrer">
            ${actionButton.label}
          </a>
        </div>
        <p style="font-size: 11px; color: #94a3b8; text-align: center; margin-top: -12px;">
          Direct link: <a href="${actionButton.url}" style="color: #059669;">${actionButton.url}</a>
        </p>
      ` : ''}
    </div>

    <!-- Official Non-Custodial Footer -->
    <div class="footer">
      <p style="margin: 0 0 6px 0; font-weight: bold; color: #0f172a;">
        Pardner Circle UK — Official Platform Communications
      </p>
      <p style="margin: 0 0 8px 0;">
        From: <strong>Pardner Circle UK &lt;admin@pardnercircleuk.com&gt;</strong> &bull; Reply-To: <strong>admin@pardnercircleuk.com</strong>
      </p>
      <p style="margin: 0 0 8px 0;">
        Support & Compliance Helpline: <a href="tel:07303022024">07303 022024</a> &bull; Email: <a href="mailto:admin@pardnercircleuk.com">admin@pardnercircleuk.com</a>
      </p>
      <p style="margin: 0; font-size: 10px; color: #94a3b8;">
        This email was dispatched securely by Pardner Circle UK. We operate as a non-custodial recordkeeping and peer governance platform for rotating savings circles.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
