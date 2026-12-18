const BRAND = {
  product: 'Sparquill Stock',
  company: 'Sparquill',
  primary: '#0f7a5f',
  secondary: '#52615a',
  accent: '#1f6f8b',
  text: '#16191d',
  muted: '#5f6368',
  background: '#f7f6f2',
  surface: '#ffffff',
  border: '#e3e1db',
};

function escapeHtml(value: string) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function layout(options: {
  title: string;
  preview: string;
  bodyHtml: string;
  frontendUrl?: string;
}) {
  const year = new Date().getFullYear();
  const frontendUrl = options.frontendUrl || process.env.FRONTEND_URL || '';
  const cta = frontendUrl
    ? `<tr>
        <td style="padding: 8px 32px 28px;">
          <a href="${escapeHtml(frontendUrl)}" style="display:inline-block;background:${BRAND.primary};color:#fff;text-decoration:none;font-family:Host Grotesk,Segoe UI,sans-serif;font-size:14px;font-weight:700;padding:12px 22px;border-radius:10px;">
            Open ${BRAND.product}
          </a>
        </td>
      </tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(options.title)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.background};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    ${escapeHtml(options.preview)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${BRAND.background};padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:${BRAND.surface};border:1px solid ${BRAND.border};border-radius:18px;overflow:hidden;">
          <tr>
            <td style="background:${BRAND.primary};padding:28px 32px;">
              <div style="font-family:Host Grotesk,Segoe UI,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.8);">
                ${BRAND.company}
              </div>
              <div style="font-family:Host Grotesk,Segoe UI,sans-serif;font-size:28px;font-weight:800;color:#fff;margin-top:6px;">
                ${BRAND.product}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 8px;font-family:Host Grotesk,Segoe UI,sans-serif;color:${BRAND.text};">
              ${options.bodyHtml}
            </td>
          </tr>
          ${cta}
          <tr>
            <td style="padding:0 32px 28px;font-family:Host Grotesk,Segoe UI,sans-serif;font-size:12px;line-height:1.6;color:${BRAND.muted};">
              This message was sent by ${BRAND.product} from ${BRAND.company}.
              If you did not expect this email, you can ignore it.
            </td>
          </tr>
        </table>
        <div style="font-family:Host Grotesk,Segoe UI,sans-serif;font-size:11px;color:${BRAND.muted};margin-top:16px;">
          © ${year} ${BRAND.company}. All rights reserved.
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function welcomeAccountEmail(params: {
  name: string;
  loginEmail: string;
  temporaryPassword: string;
  frontendUrl?: string;
}) {
  const name = escapeHtml(params.name || 'there');
  const loginEmail = escapeHtml(params.loginEmail);
  const temporaryPassword = escapeHtml(params.temporaryPassword);
  const subject = `Welcome to ${BRAND.product}`;
  const html = layout({
    title: subject,
    preview: `Your ${BRAND.product} account is ready.`,
    frontendUrl: params.frontendUrl,
    bodyHtml: `
      <h1 style="margin:0 0 12px;font-family:Host Grotesk,Segoe UI,sans-serif;font-size:22px;font-weight:800;color:${BRAND.text};">
        Welcome, ${name}
      </h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${BRAND.muted};">
        Your ${BRAND.product} inventory workspace account has been created. Sign in with the credentials below, then update your password from your profile.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${BRAND.background};border:1px solid ${BRAND.border};border-radius:12px;margin:0 0 16px;">
        <tr>
          <td style="padding:16px 18px;font-family:Host Grotesk,Segoe UI,sans-serif;font-size:14px;color:${BRAND.text};">
            <div style="margin-bottom:8px;"><strong>Login email</strong><br/><span style="color:${BRAND.muted};">${loginEmail}</span></div>
            <div><strong>Temporary password</strong><br/><span style="font-family:Atkinson Hyperlegible Mono,ui-monospace,monospace;letter-spacing:0.04em;color:${BRAND.primary};">${temporaryPassword}</span></div>
          </td>
        </tr>
      </table>
      <p style="margin:0;font-size:14px;line-height:1.7;color:${BRAND.muted};">
        Keep this email private. Anyone with these credentials can access your workspace.
      </p>
    `,
  });
  return { subject, html };
}

export function passwordResetOtpEmail(params: {
  name?: string;
  otp: string;
  frontendUrl?: string;
}) {
  const name = escapeHtml(params.name || 'there');
  const otp = escapeHtml(params.otp);
  const subject = `${BRAND.product} password reset code`;
  const html = layout({
    title: subject,
    preview: `Your ${BRAND.product} verification code is ${params.otp}`,
    frontendUrl: params.frontendUrl
      ? `${params.frontendUrl.replace(/\/$/, '')}/forgot/password`
      : undefined,
    bodyHtml: `
      <h1 style="margin:0 0 12px;font-family:Host Grotesk,Segoe UI,sans-serif;font-size:22px;font-weight:800;color:${BRAND.text};">
        Reset your password
      </h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${BRAND.muted};">
        Hi ${name}, use this one-time verification code to reset your ${BRAND.product} password. It expires in 10 minutes.
      </p>
      <div style="text-align:center;margin:8px 0 20px;">
        <div style="display:inline-block;background:${BRAND.background};border:1px dashed ${BRAND.accent};border-radius:12px;padding:16px 28px;font-family:Atkinson Hyperlegible Mono,ui-monospace,monospace;font-size:28px;font-weight:700;letter-spacing:0.28em;color:${BRAND.primary};">
          ${otp}
        </div>
      </div>
      <p style="margin:0;font-size:14px;line-height:1.7;color:${BRAND.muted};">
        If you did not request a password reset, you can safely ignore this email.
      </p>
    `,
  });
  return { subject, html };
}

export function accessRequestReceivedEmail(params: {
  name: string;
  organization: string;
  frontendUrl?: string;
}) {
  const name = escapeHtml(params.name);
  const organization = escapeHtml(params.organization);
  const subject = `We received your ${BRAND.product} access request`;
  const html = layout({
    title: subject,
    preview: `Thanks for requesting access to ${BRAND.product}.`,
    frontendUrl: params.frontendUrl,
    bodyHtml: `
      <h1 style="margin:0 0 12px;font-family:Host Grotesk,Segoe UI,sans-serif;font-size:22px;font-weight:800;color:${BRAND.text};">
        Request received
      </h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${BRAND.muted};">
        Hi ${name}, thanks for requesting ${BRAND.product} access for <strong style="color:${BRAND.text};">${organization}</strong>. Our team will review your request and follow up soon.
      </p>
    `,
  });
  return { subject, html };
}

export function accessRequestStatusEmail(params: {
  name: string;
  status: string;
  notes?: string;
  frontendUrl?: string;
}) {
  const name = escapeHtml(params.name);
  const status = escapeHtml(params.status);
  const notes = params.notes ? escapeHtml(params.notes) : '';
  const subject = `Your ${BRAND.product} access request is ${params.status}`;
  const html = layout({
    title: subject,
    preview: `Your access request status is now ${params.status}.`,
    frontendUrl: params.frontendUrl,
    bodyHtml: `
      <h1 style="margin:0 0 12px;font-family:Host Grotesk,Segoe UI,sans-serif;font-size:22px;font-weight:800;color:${BRAND.text};">
        Access request update
      </h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${BRAND.muted};">
        Hi ${name}, your ${BRAND.product} access request is now marked as
        <strong style="color:${BRAND.text};">${status}</strong>.
      </p>
      ${
        notes
          ? `<p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:${BRAND.muted};"><strong style="color:${BRAND.text};">Note from our team:</strong><br/>${notes}</p>`
          : ''
      }
    `,
  });
  return { subject, html };
}
