/**
 * POST /api/applications — candidate application with CV attachment.
 *
 * Cloudflare Pages Function. Validates the submission (fields, file type by extension
 * AND file signature, 5 MB limit, honeypot + timing spam checks), then emails it as an
 * HTML table with the CV attached via the Resend API. Nothing is stored: the CV only
 * exists in memory for the duration of the request.
 *
 * Required environment variables (Cloudflare Pages → Settings → Variables and Secrets):
 *   RESEND_API_KEY     secret  — Resend API key
 *   APPLICATION_TO     text    — recipient, e.g. turbineer_001@outlook.com
 *   APPLICATION_FROM   text    — verified sender, e.g. "Turbineer Careers <careers@your-domain.com>"
 * Optional:
 *   ALLOWED_ORIGINS    text    — comma-separated origins allowed to post (defaults to same-origin only)
 */

interface Env {
  RESEND_API_KEY?: string;
  APPLICATION_TO?: string;
  APPLICATION_FROM?: string;
  ALLOWED_ORIGINS?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 512 * 1024;
const MIN_FILL_MS = 4000;
const RESEND_URL = 'https://api.resend.com/emails';

type DocKind = 'pdf' | 'doc' | 'docx';
const EXTENSIONS: Record<string, DocKind> = { pdf: 'pdf', doc: 'doc', docx: 'docx' };
const SIGNATURES: Record<DocKind, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46], // %PDF
  docx: [0x50, 0x4b, 0x03, 0x04], // ZIP container (Office Open XML)
  doc: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], // OLE2 compound file
};
const MIME: Record<DocKind, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

interface FieldRule {
  key: string;
  label: string;
  required: boolean;
  max: number;
}

/** Order here is the order of rows in the email. */
const FIELDS: FieldRule[] = [
  { key: 'fullName', label: 'Full Name', required: true, max: 100 },
  { key: 'email', label: 'Email', required: true, max: 150 },
  { key: 'phone', label: 'Phone', required: true, max: 30 },
  { key: 'location', label: 'Current Location', required: true, max: 120 },
  { key: 'experience', label: 'Years of Experience', required: true, max: 10 },
  { key: 'specialization', label: 'Technical Specialization', required: true, max: 120 },
  { key: 'currentPosition', label: 'Current Position', required: false, max: 120 },
  { key: 'preferredIndustry', label: 'Preferred Industry', required: false, max: 120 },
  { key: 'availability', label: 'Availability', required: true, max: 120 },
  { key: 'message', label: 'Message', required: false, max: 2000 },
];

const json = (status: number, body: Record<string, unknown>): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

/** Strip control characters and collapse whitespace (message keeps its line breaks). */
const clean = (value: string, multiline: boolean): string => {
  const noCtrl = value.replace(multiline ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ');
  return multiline ? noCtrl.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : noCtrl.replace(/\s+/g, ' ').trim();
};

const formatBytes = (bytes: number): string =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function safeFileName(name: string, kind: DocKind): string {
  const base = name
    .replace(/\.[^.]*$/, '')
    .replace(/[^A-Za-z0-9 _.-]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return `${base || 'CV'}.${kind}`;
}

function originAllowed(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // non-browser clients; other checks still apply
  const allowed = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (allowed.length) return allowed.includes(origin);
  return origin === new URL(request.url).origin;
}

export interface ApplicationEmail {
  subject: string;
  html: string;
  text: string;
}

/** Builds the notification email (exported for tests). */
export function buildEmail(values: Record<string, string>, file: { name: string; size: number }, submittedAt: string): ApplicationEmail {
  const rows: [string, string][] = FIELDS.map((f) => [f.label, values[f.key] || '—']);
  rows.push(['Resume / CV', `${file.name} (${formatBytes(file.size)}) — attached`]);
  rows.push(['Submitted', submittedAt]);

  const cell = (label: string, value: string): string => {
    let html = escapeHtml(value).replace(/\n/g, '<br>');
    if (label === 'Email' && value !== '—') html = `<a href="mailto:${escapeHtml(value)}" style="color:#6a4fc0;">${html}</a>`;
    if (label === 'Phone' && value !== '—') html = `<a href="tel:${escapeHtml(value.replace(/[^\d+]/g, ''))}" style="color:#6a4fc0;">${html}</a>`;
    return html;
  };

  const tableRows = rows
    .map(
      ([label, value], i) => `
          <tr style="background:${i % 2 ? '#ffffff' : '#f6f3fc'};">
            <th align="left" valign="top" style="padding:12px 16px;width:34%;font-weight:600;color:#2e2235;border-bottom:1px solid #e6e0f2;">${escapeHtml(label)}</th>
            <td valign="top" style="padding:12px 16px;color:#33303a;border-bottom:1px solid #e6e0f2;">${cell(label, value)}</td>
          </tr>`,
    )
    .join('');

  const name = values['fullName'];
  const subject = `New Candidate Application – ${name}`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f1eef6;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1eef6;padding:24px 0;font-family:Segoe UI,Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#2e2235;padding:22px 24px;">
                <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#d4fc88;font-weight:700;">Turbineer Industrial Services</div>
                <div style="margin-top:6px;font-size:20px;color:#ffffff;">New candidate application</div>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 24px 8px;color:#33303a;">
                A new application was submitted through the website by <strong>${escapeHtml(name)}</strong>. The candidate’s CV is attached to this email.
              </td>
            </tr>
            <tr>
              <td style="padding:8px 24px 24px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #e6e0f2;border-radius:8px;">
                  <tr style="background:#9271db;">
                    <th align="left" style="padding:12px 16px;color:#ffffff;font-weight:600;">Field</th>
                    <th align="left" style="padding:12px 16px;color:#ffffff;font-weight:600;">Applicant Details</th>
                  </tr>${tableRows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 24px 24px;font-size:12px;color:#77727f;">
                Reply to this email to respond to the candidate directly.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    'New candidate application — Turbineer Industrial Services',
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Reply to this email to respond to the candidate directly.',
  ].join('\n');

  return { subject, html, text };
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  if (!originAllowed(request, env)) return json(403, { error: 'This request is not allowed.' });

  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > MAX_REQUEST_BYTES) return json(413, { error: 'Your CV must be 5 MB or smaller.' });
  if (!(request.headers.get('Content-Type') ?? '').includes('multipart/form-data')) {
    return json(415, { error: 'Unsupported submission format.' });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { error: 'The submission could not be read. Please try again.' });
  }

  // --- Spam protection: honeypot + minimum time on form.
  if (String(form.get('website') ?? '').trim()) return json(200, { ok: true });
  const startedAt = Number(form.get('startedAt'));
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return json(400, { error: 'Please take a moment to review your details, then submit again.' });
  }

  // --- Field validation.
  const values: Record<string, string> = {};
  const invalid: string[] = [];
  for (const f of FIELDS) {
    const raw = form.get(f.key);
    const value = clean(typeof raw === 'string' ? raw : '', f.key === 'message');
    if ((f.required && !value) || value.length > f.max) invalid.push(f.key);
    values[f.key] = value;
  }
  if (values['email'] && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values['email'])) invalid.push('email');
  if (values['phone'] && !/^[+\d\s()-]{6,20}$/.test(values['phone'])) invalid.push('phone');
  const years = Number(values['experience']);
  if (values['experience'] && (!Number.isFinite(years) || years < 0 || years > 60)) invalid.push('experience');
  if (form.get('consent') !== 'true') invalid.push('consent');
  if (invalid.length) {
    return json(422, { error: 'Please check the highlighted fields and try again.', fields: [...new Set(invalid)] });
  }
  values['experience'] = `${years} ${years === 1 ? 'year' : 'years'}`;

  // --- CV validation: present, size, extension and real file signature.
  const cv = form.get('cv');
  if (!cv || typeof cv === 'string') return json(422, { error: 'Please attach your CV.', fields: ['cv'] });
  if (cv.size === 0 || cv.size > MAX_FILE_BYTES) return json(422, { error: 'Your CV must be 5 MB or smaller.', fields: ['cv'] });
  const kind = EXTENSIONS[(cv.name.split('.').pop() ?? '').toLowerCase()];
  if (!kind) return json(422, { error: 'Please upload your CV as a PDF, DOC or DOCX file.', fields: ['cv'] });
  const buffer = await cv.arrayBuffer();
  const head = new Uint8Array(buffer.slice(0, 8));
  if (!SIGNATURES[kind].every((byte, i) => head[i] === byte)) {
    return json(422, { error: 'This file does not look like a valid PDF or Word document.', fields: ['cv'] });
  }

  // --- Configuration (recipient and keys are server-side only).
  if (!env.RESEND_API_KEY || !env.APPLICATION_TO || !env.APPLICATION_FROM) {
    console.error('applications: missing RESEND_API_KEY / APPLICATION_TO / APPLICATION_FROM');
    return json(500, { error: 'The application service is not available right now. Please email your CV instead.' });
  }

  const submissionId = String(form.get('submissionId') ?? '');
  const fileName = safeFileName(cv.name, kind);
  const submittedAt =
    new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' }).format(new Date()) + ' IST';
  const email = buildEmail(values, { name: fileName, size: cv.size }, submittedAt);

  const headers: Record<string, string> = {
    Authorization: `Bearer ${env.RESEND_API_KEY}`,
    'Content-Type': 'application/json',
  };
  // Same submission retried (double click, network retry) is delivered only once.
  if (/^[A-Za-z0-9-]{8,64}$/.test(submissionId)) headers['Idempotency-Key'] = `application-${submissionId}`;

  let response: Response;
  try {
    response = await fetch(RESEND_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        from: env.APPLICATION_FROM,
        to: [env.APPLICATION_TO],
        reply_to: values['email'],
        subject: email.subject,
        html: email.html,
        text: email.text,
        attachments: [{ filename: fileName, content: toBase64(buffer), content_type: MIME[kind] }],
      }),
    });
  } catch (error) {
    console.error('applications: email request failed', error);
    return json(502, { error: 'We couldn’t send your application right now. Please try again in a few minutes.' });
  }

  if (!response.ok) {
    console.error('applications: email service responded', response.status, await response.text().catch(() => ''));
    return json(502, { error: 'We couldn’t send your application right now. Please try again in a few minutes.' });
  }

  const result = (await response.json().catch(() => ({}))) as { id?: string };
  if (!result.id) {
    console.error('applications: email service returned no message id');
    return json(502, { error: 'We couldn’t confirm your application was sent. Please try again.' });
  }

  return json(200, { ok: true });
}

export function onRequest(): Response {
  return json(405, { error: 'Method not allowed.' });
}
