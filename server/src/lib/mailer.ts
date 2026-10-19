// Sends the contact-form notification to TIF's official inbox through Brevo (Sendinblue),
// which the foundation already uses for email. If the env vars are not set the call is a no-op
// (the message is still saved in the admin inbox), so a missing key never breaks the form.
//
//   BREVO_API_KEY       API key from Brevo (SMTP & API > API keys)
//   MAIL_FROM_EMAIL     a verified sender in Brevo, e.g. info@tissincubefoundation.com
//   MAIL_FROM_NAME      optional display name (default "TISS Incube Foundation Website")
//   CONTACT_TO_EMAIL    where enquiries go (comma-separated for several); default MAIL_FROM_EMAIL

interface ContactMail {
  name: string;
  email: string;
  subject?: string | null;
  message: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const mailerConfigured = () => Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM_EMAIL);

export async function sendContactNotification(c: ContactMail): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM_EMAIL;
  if (!apiKey || !from) return false;

  const to = (process.env.CONTACT_TO_EMAIL || from)
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean)
    .map((email) => ({ email }));

  const subject = c.subject?.trim() ? c.subject.trim() : 'New enquiry from the website';
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;color:#133324">
      <h2 style="margin:0 0 12px">New enquiry from the website</h2>
      <p style="margin:0 0 4px"><strong>Name:</strong> ${escapeHtml(c.name)}</p>
      <p style="margin:0 0 4px"><strong>Email:</strong> ${escapeHtml(c.email)}</p>
      <p style="margin:0 0 12px"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <div style="padding:12px 14px;background:#f5f2ea;border-left:3px solid #c59b27;white-space:pre-wrap">${escapeHtml(c.message)}</div>
      <p style="margin:16px 0 0;font-size:12px;color:#666">Reply to this email to answer ${escapeHtml(c.name)} directly.</p>
    </div>`;

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: process.env.MAIL_FROM_NAME || 'TISS Incube Foundation Website', email: from },
      to,
      replyTo: { email: c.email, name: c.name },
      subject: `[Website] ${subject}`,
      htmlContent: html,
      textContent: `New enquiry from the website\n\nName: ${c.name}\nEmail: ${c.email}\nSubject: ${subject}\n\n${c.message}\n`,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    console.error('Contact email failed:', res.status, (await res.text()).slice(0, 200));
    return false;
  }
  return true;
}
