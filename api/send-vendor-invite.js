import { HttpError } from './_lib/firebaseToken.js';
import { clean, env, readBody, requireAdmin } from './_lib/auth.js';
import { createMailer } from './send-invite.js';

/**
 * POST /api/send-vendor-invite — emails a vendor that Box Theory has added them, via the same
 * Gmail SMTP mailbox as team invites (SMTP_USER / SMTP_PASS; see send-invite.js). No domain needed.
 * Only signed-in Box Theory admins can call it (Firebase ID token in the Authorization header).
 */

const EMAIL_PATTERN = /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/;

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function buildEmail({ vendorName, contactName, inviterName }) {
  const hello = contactName || vendorName;
  const subject = 'You have been added as a Box Theory vendor';
  const lines = [
    `${inviterName || 'The Box Theory team'} has added ${vendorName} to the Box Theory vendor list.`,
    'We will get in touch when a project needs your services.',
    'If any of your details are wrong, just reply to this email and we will fix them.',
  ];
  const text = [`Hello ${hello},`, '', ...lines, '', 'Thank you,', 'Box Theory'].join('\n');
  const html = `<!doctype html>
<html lang="en"><body style="margin:0;padding:24px 12px;background:#f6f4f1;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#2b211d;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">
    <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e8e2da;border-radius:16px;overflow:hidden;">
      <tr><td style="background:#4a3831;padding:22px 32px;font-size:20px;font-weight:700;letter-spacing:.3px;color:#ffffff;">Box <span style="color:#b99a60;">Theory</span></td></tr>
      <tr><td style="padding:32px;font-size:15px;line-height:24px;">
        <p style="margin:0 0 16px;font-size:18px;font-weight:700;">Hello ${escapeHtml(hello)},</p>
        ${lines.map((line) => `<p style="margin:0 0 14px;color:#4a3f38;">${escapeHtml(line)}</p>`).join('\n        ')}
        <p style="margin:24px 0 0;color:#6e625b;">Thank you,<br>Box Theory</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
  return { subject, text, html };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Use POST.' });
  }

  try {
    const inviter = await requireAdmin(req, 'send invitations');
    const body = readBody(req);
    const email = clean(body.email, 254).toLowerCase();
    const vendorName = clean(body.name);
    if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Enter a valid email address.');
    if (!vendorName) throw new HttpError(400, 'The vendor needs a name.');

    const { user, transport } = await createMailer();
    const message = buildEmail({ vendorName, contactName: clean(body.contactPerson), inviterName: inviter.name });
    const info = await transport.sendMail({
      from: { name: env('MAIL_FROM_NAME', 'Box Theory'), address: user },
      to: { name: vendorName, address: email },
      replyTo: inviter.email,
      ...message,
    });
    return res.status(200).json({ ok: true, id: info.messageId });
  } catch (error) {
    if (error instanceof HttpError) return res.status(error.status).json({ ok: false, error: error.message });
    console.error('[send-vendor-invite]', error);
    const msg =
      error?.code === 'EAUTH'
        ? 'Gmail refused the login. SMTP_PASS must be a Google App Password for the Snap Infinity mailbox.'
        : `The invitation email could not be sent: ${error?.response || error?.message || 'unknown error'}`; // admin-only endpoint, so the SMTP reason is safe to show
    return res.status(502).json({ ok: false, error: msg });
  }
}
