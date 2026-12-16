/**
 * TURBINEER — website forms endpoint (Google Apps Script Web App).
 *
 * Receives the three website forms, validates them server-side and emails them with
 * GmailApp.sendEmail():
 *   CAREERS           — applicant details + the ORIGINAL CV as an attachment
 *   MANPOWER_ENQUIRY  — client manpower requirement
 *   GENERAL_ENQUIRY   — general contact message
 * Optionally archives CVs in a private Google Drive folder.
 *
 * Deploy: Web app · Execute as: Me (the owning account) · Who has access: Anyone.
 * Configure: run setupTurbineer() once (Script Properties). No secrets live in the website.
 *
 * Request (POST, Content-Type text/plain, body = JSON), common fields:
 *   { form, ref, target, startedAt, website(honeypot), ... }
 *   CAREERS:          consent, applicant{ fullName, email, phone, location, qualification,
 *                     experience, preferredRole, equipmentExperience, message }, cv{ name, type, size, data(base64) }
 *   MANPOWER_ENQUIRY: enquiry{ name, company, email, phone, industry, equipment, requiredRole,
 *                     headcount, siteLocation, startDate }
 *   GENERAL_ENQUIRY:  enquiry{ name, email, phone, subject, message }, cv?{ name, type, size, data(base64) }
 * Response (JSON): { ok: true, ref, status: 'sent', attached (number of files attached), duplicate? }
 *               or { ok: false, ref, code, message, retryable, fields? }
 *
 * Status check (GET, JSONP): ?action=status&ref=...&callback=fn
 *   → fn({ ok: true, ref, status: 'sent' | 'processing' | 'failed' | 'not_found' })
 */

// ------------------------------------------------------------------ Settings
var MAX_CV_BYTES = 5 * 1024 * 1024;
var MIN_FILL_MS = 3000; // faster than this = automated submission
var REF_TTL_DAYS = 14; // how long submission references are remembered (duplicate protection)
var LIMIT_PER_HOUR = 30; // all forms, all visitors
var LIMIT_PER_EMAIL_PER_DAY = 3; // per form, per visitor email address
var ALLOWED_EXT = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
var ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/octet-stream',
  '',
];
var FORMS = {
  CAREERS: buildCareers_,
  MANPOWER_ENQUIRY: buildManpower_,
  GENERAL_ENQUIRY: buildGeneral_,
};
var BRAND = { navy: '#101C2C', orange: '#F28C28', bg: '#F4F6F8', text: '#202B38', muted: '#667085', line: '#E4E7EC' };

/**
 * Run ONCE from the Apps Script editor (select it, click Run) to store the configuration.
 * Recipients live here, server side — the website only sends a target name.
 */
function setupTurbineer() {
  PropertiesService.getScriptProperties().setProperties({
    RECIPIENTS: JSON.stringify({
      stage: 'rankyoudigitalclient@gmail.com',
      // Temporary: all live submissions go to rankyoudigitalclient@gmail.com. Company inbox later: turbineer_001@outlook.com
      live: 'rankyoudigitalclient@gmail.com',
    }),
    // Optional: ID of a private Google Drive folder for CV copies ('' = no archive).
    ARCHIVE_FOLDER_ID: '',
  });
  Logger.log('TURBINEER configuration saved. Remaining email quota today: ' + MailApp.getRemainingDailyQuota());
}

// ------------------------------------------------------------------ Entry points
function doPost(e) {
  var ref = '';
  try {
    var req = parseRequest_(e);
    ref = req.ref;

    // Honeypot: silently accept (bots learn nothing) but never send.
    if (req.website) return json_({ ok: true, ref: ref, status: 'sent' });

    var form = String(req.form || 'CAREERS');
    if (!FORMS.hasOwnProperty(form)) throw fail_('bad_request', 'Unknown form.');
    var config = config_(req.target);
    var mail = FORMS[form](req); // validates everything for this form; nothing is sent yet

    // Duplicate protection + rate limiting, serialised with a lock.
    var gate = reserve_(ref, mail.replyTo, form);
    if (gate) return json_(gate);

    try {
      if (MailApp.getRemainingDailyQuota() < 1) {
        throw fail_('quota', 'The daily email limit has been reached. Please try again tomorrow or contact us by phone or email.', true);
      }
      var submittedAt = Utilities.formatDate(new Date(), 'Asia/Kolkata', "dd MMM yyyy, HH:mm 'IST'");
      GmailApp.sendEmail(config.recipient, mail.subject, plainText_(mail, ref, submittedAt), {
        htmlBody: emailHtml_(mail, ref, submittedAt),
        attachments: mail.attachments,
        replyTo: mail.replyTo,
        name: mail.senderName,
      });
      if (mail.attachments.length) archive_(mail.attachments[0], ref, config.archiveFolderId); // optional; never blocks the email
      mark_(ref, 'sent');
      // `attached` lets the website confirm a CV really went out with the email.
      return json_({ ok: true, ref: ref, status: 'sent', attached: mail.attachments.length });
    } catch (sendError) {
      mark_(ref, 'failed');
      if (!sendError.turbineer && /too many times|quota|limit exceeded/i.test(String(sendError && sendError.message))) {
        throw fail_('quota', 'The daily email limit has been reached. Please try again tomorrow or contact us by phone or email.', true);
      }
      throw sendError;
    }
  } catch (err) {
    var known = err && err.turbineer;
    if (!known) console.error('Unexpected error for ' + ref + ': ' + (err && err.stack ? err.stack : err));
    return json_({
      ok: false,
      ref: ref,
      code: known ? err.code : 'server_error',
      message: known ? err.message : 'We could not process your submission right now. Please try again later.',
      fields: known ? err.fields : undefined,
      retryable: known ? !!err.retryable : true,
    });
  }
}

/** Status of a submission reference, as JSONP (readable cross-origin from any website). */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var callback = String(p.callback || '');
  var body;
  if (p.action === 'status' && /^[A-Za-z0-9-]{8,64}$/.test(String(p.ref || ''))) {
    var entry = readRef_(String(p.ref));
    body = { ok: true, ref: String(p.ref), status: entry ? entry.s : 'not_found' };
  } else {
    body = { ok: false, code: 'bad_request' };
  }
  if (/^[A-Za-z_$][\w$]{0,63}$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + JSON.stringify(body) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return json_(body);
}

// ------------------------------------------------------------------ Request + validation
function parseRequest_(e) {
  if (!e || !e.postData || !e.postData.contents) throw fail_('bad_request', 'Empty request.');
  var req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (x) {
    throw fail_('bad_request', 'Malformed request.');
  }
  if (!req || typeof req !== 'object') throw fail_('bad_request', 'Malformed request.');
  if (!/^[A-Za-z0-9-]{8,64}$/.test(String(req.ref || ''))) throw fail_('bad_request', 'Missing application reference.');
  if (req.startedAt && Date.now() - Number(req.startedAt) < MIN_FILL_MS) {
    throw fail_('too_fast', 'Please take a moment to check your details, then submit again.', true);
  }
  req.ref = String(req.ref);
  return req;
}

function config_(target) {
  var props = PropertiesService.getScriptProperties();
  var recipients = {};
  try {
    recipients = JSON.parse(props.getProperty('RECIPIENTS') || '{}');
  } catch (x) {}
  var recipient = recipients[String(target || '')];
  if (!recipient || !isEmail_(recipient)) throw fail_('not_configured', 'Online submissions are not configured yet. Please contact us by email or phone.');
  return { recipient: recipient, archiveFolderId: props.getProperty('ARCHIVE_FOLDER_ID') || '' };
}

// ------------------------------------------------------------------ Forms: validate + describe the email
/** CAREERS: applicant details + original CV attachment. */
function buildCareers_(req) {
  var a = validateApplicant_(req);
  var cv = validateCv_(req.cv);
  var blob = Utilities.newBlob(cv.bytes, ALLOWED_EXT[cv.ext], cv.safeName);
  return {
    senderName: 'TURBINEER Careers',
    replyTo: a.email,
    subject: 'New Careers Application – ' + oneLine_(a.fullName) + ' – ' + oneLine_(a.preferredRole),
    label: 'New Application',
    title: a.fullName,
    subtitle: ['Applied for', a.preferredRole],
    rows: [
      ['Full Name', a.fullName],
      ['Preferred Role', a.preferredRole],
      ['Equipment Experience', a.equipmentExperience],
      ['Qualification', a.qualification],
      ['Experience', a.experience + ' years'],
      ['Email', a.email, 'email'],
      ['Phone', a.phone],
      ['Current Location', a.location],
      ['Additional Message', a.message || '—'],
      ['Attached CV', cv.safeName + ' (' + formatSize_(cv.size) + ')'],
    ],
    note: 'The applicant’s original CV is attached to this email. Reply to this email to contact the applicant directly.',
    attachments: [blob],
  };
}

/** MANPOWER_ENQUIRY: a client's manpower requirement. */
function buildManpower_(req) {
  var q = req.enquiry || {};
  var d = {
    name: clean_(q.name, 100),
    company: clean_(q.company, 150),
    email: clean_(q.email, 150),
    phone: clean_(q.phone, 30),
    industry: clean_(q.industry, 60),
    equipment: clean_(q.equipment, 80),
    requiredRole: clean_(q.requiredRole, 1000, true),
    headcount: clean_(q.headcount, 6),
    siteLocation: clean_(q.siteLocation, 150),
    startDate: clean_(q.startDate, 40),
  };
  var bad = [];
  ['name', 'company', 'industry', 'equipment', 'siteLocation', 'startDate'].forEach(function (k) {
    if (!d[k]) bad.push(k);
  });
  if (!isEmail_(d.email)) bad.push('email');
  if (!/^[+\d\s()-]{6,20}$/.test(d.phone)) bad.push('phone');
  if (d.requiredRole.length < 3) bad.push('requiredRole');
  if (!/^\d{1,4}$/.test(d.headcount) || Number(d.headcount) < 1) bad.push('headcount');
  invalidIf_(bad);
  return {
    senderName: 'TURBINEER Website',
    replyTo: d.email,
    subject: 'New Manpower Enquiry – ' + oneLine_(d.company) + ' – TURBINEER',
    label: 'Manpower Enquiry',
    title: d.company,
    subtitle: ['Requirement', d.headcount + ' × ' + d.equipment + ' · ' + d.industry],
    rows: [
      ['Name', d.name],
      ['Company', d.company],
      ['Email', d.email, 'email'],
      ['Phone / WhatsApp', d.phone],
      ['Industry', d.industry],
      ['Equipment Type', d.equipment],
      ['Required Role & Skills', d.requiredRole],
      ['Number of People', d.headcount],
      ['Site Location', d.siteLocation],
      ['Required Start Date', d.startDate],
    ],
    note: 'Sent from the manpower enquiry form on the TURBINEER website. Reply to this email to contact the client directly.',
    attachments: [],
  };
}

/** GENERAL_ENQUIRY: a general contact message. */
function buildGeneral_(req) {
  var q = req.enquiry || {};
  var d = {
    name: clean_(q.name, 100),
    email: clean_(q.email, 150),
    phone: clean_(q.phone, 30),
    subject: clean_(q.subject, 150),
    message: clean_(q.message, 2000, true),
  };
  var bad = [];
  if (!d.name) bad.push('name');
  if (!isEmail_(d.email)) bad.push('email');
  if (!/^[+\d\s()-]{6,20}$/.test(d.phone)) bad.push('phone');
  if (!d.subject) bad.push('subject');
  if (d.message.length < 10) bad.push('message');
  invalidIf_(bad);
  // Optional CV (the "Enquire Now" form): same checks as Careers, attached to the email.
  var cv = req.cv ? validateCv_(req.cv) : null;
  var rows = [
    ['Name', d.name],
    ['Email', d.email, 'email'],
    ['Phone', d.phone],
    ['Subject', d.subject],
    ['Message', d.message],
  ];
  if (cv) rows.push(['Attached CV', cv.safeName + ' (' + formatSize_(cv.size) + ')']);
  return {
    senderName: 'TURBINEER Website',
    replyTo: d.email,
    subject: 'New General Enquiry – ' + oneLine_(d.name) + ' – TURBINEER',
    label: 'General Enquiry',
    title: d.subject,
    subtitle: ['From', d.name],
    rows: rows,
    note: cv
      ? 'The visitor’s CV is attached to this email. Reply to this email to answer directly.'
      : 'Sent from the general enquiry form on the TURBINEER website. Reply to this email to answer directly.',
    attachments: cv ? [Utilities.newBlob(cv.bytes, ALLOWED_EXT[cv.ext], cv.safeName)] : [],
  };
}

function invalidIf_(bad) {
  if (!bad.length) return;
  var e = fail_('invalid_fields', 'Please check the highlighted fields and try again.');
  e.fields = bad;
  throw e;
}

function validateApplicant_(req) {
  var a = req.applicant || {};
  var out = {
    fullName: clean_(a.fullName, 100),
    email: clean_(a.email, 150),
    phone: clean_(a.phone, 30),
    location: clean_(a.location, 120),
    qualification: clean_(a.qualification, 150),
    experience: clean_(a.experience, 10),
    preferredRole: clean_(a.preferredRole, 120),
    equipmentExperience: clean_(a.equipmentExperience, 400),
    message: clean_(a.message, 2000, true),
  };
  var bad = [];
  ['fullName', 'location', 'qualification', 'preferredRole', 'equipmentExperience'].forEach(function (k) {
    if (!out[k]) bad.push(k);
  });
  if (!isEmail_(out.email)) bad.push('email');
  if (!/^[+\d\s()-]{6,20}$/.test(out.phone)) bad.push('phone');
  var years = Number(out.experience);
  if (!/^\d{1,2}(\.\d)?$/.test(out.experience) || years < 0 || years > 60) bad.push('experience');
  if (req.consent !== true) bad.push('consent');
  invalidIf_(bad);
  return out;
}

function validateCv_(cv) {
  if (!cv || !cv.data || !cv.name) throw fail_('cv_missing', 'Please attach your CV.');
  var name = String(cv.name);
  var ext = (name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXT[ext]) throw fail_('cv_type', 'Your CV must be a PDF, DOC or DOCX file.');
  if (ALLOWED_TYPES.indexOf(String(cv.type || '')) === -1) throw fail_('cv_type', 'Your CV must be a PDF, DOC or DOCX file.');
  // base64 inflates by ~4/3: reject oversize payloads before decoding.
  if (String(cv.data).length > Math.ceil(MAX_CV_BYTES / 3) * 4 + 8) throw fail_('cv_size', 'Your CV is larger than 5 MB. Please upload a smaller file.');
  var bytes;
  try {
    bytes = Utilities.base64Decode(String(cv.data));
  } catch (x) {
    throw fail_('cv_corrupt', 'Your CV could not be read. Please choose the file again.');
  }
  if (!bytes.length) throw fail_('cv_empty', 'Your CV file is empty.');
  if (bytes.length > MAX_CV_BYTES) throw fail_('cv_size', 'Your CV is larger than 5 MB. Please upload a smaller file.');
  if (!signatureMatches_(bytes, ext)) throw fail_('cv_type', 'The file content does not match a PDF, DOC or DOCX document.');
  var base = name.replace(/\.[^.]*$/, '').replace(/[^A-Za-z0-9 ._-]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 80) || 'CV';
  return { bytes: bytes, ext: ext, safeName: base + '.' + ext, size: bytes.length };
}

/** Real file signatures: PDF "%PDF", DOCX zip "PK\x03\x04", DOC OLE "D0 CF 11 E0 A1 B1 1A E1". */
function signatureMatches_(b, ext) {
  var u = function (i) {
    return b[i] & 0xff;
  };
  if (ext === 'pdf') return u(0) === 0x25 && u(1) === 0x50 && u(2) === 0x44 && u(3) === 0x46;
  if (ext === 'docx') return u(0) === 0x50 && u(1) === 0x4b && u(2) === 0x03 && u(3) === 0x04;
  if (ext === 'doc') {
    var ole = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
    for (var i = 0; i < ole.length; i++) if (u(i) !== ole[i]) return false;
    return true;
  }
  return false;
}

// ------------------------------------------------------------------ Duplicates + rate limits (PropertiesService + LockService)
/** Returns a response to send instead of processing, or null to proceed. */
function reserve_(ref, email, form) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw fail_('busy', 'The server is busy. Please try again in a minute.', true);
  try {
    var props = PropertiesService.getScriptProperties();
    prune_(props);

    var existing = readRef_(ref, props);
    if (existing && existing.s === 'sent') return { ok: true, ref: ref, status: 'sent', duplicate: true };
    if (existing && existing.s === 'processing') {
      return { ok: false, ref: ref, code: 'in_progress', message: 'This submission is already being processed.', retryable: false };
    }

    var now = new Date();
    var hourKey = 'rl:h:' + Utilities.formatDate(now, 'UTC', 'yyyyMMddHH');
    var dayKey = 'rl:e:' + Utilities.formatDate(now, 'UTC', 'yyyyMMdd') + ':' + hash_(form + ':' + email.toLowerCase());
    var hourCount = Number(props.getProperty(hourKey) || 0);
    var emailCount = Number(props.getProperty(dayKey) || 0);
    if (hourCount >= LIMIT_PER_HOUR) throw fail_('rate_limited', 'We are receiving many submissions right now. Please try again later.', true);
    if (emailCount >= LIMIT_PER_EMAIL_PER_DAY) {
      throw fail_('rate_limited', 'We have already received several submissions from this email address today.', false);
    }
    props.setProperty(hourKey, String(hourCount + 1));
    props.setProperty(dayKey, String(emailCount + 1));
    props.setProperty('ref:' + ref, JSON.stringify({ s: 'processing', t: now.getTime() }));
    return null;
  } finally {
    lock.releaseLock();
  }
}

function mark_(ref, status) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    PropertiesService.getScriptProperties().setProperty('ref:' + ref, JSON.stringify({ s: status, t: Date.now() }));
  } finally {
    lock.releaseLock();
  }
}

function readRef_(ref, props) {
  var raw = (props || PropertiesService.getScriptProperties()).getProperty('ref:' + ref);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (x) {
    return null;
  }
}

/** Removes expired references and old rate-limit counters (the property store is capped at 500 KB). */
function prune_(props) {
  var all = props.getProperties();
  var cutoff = Date.now() - REF_TTL_DAYS * 86400000;
  var today = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd');
  var thisHour = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('ref:') === 0) {
      try {
        if (JSON.parse(all[k]).t < cutoff) props.deleteProperty(k);
      } catch (x) {
        props.deleteProperty(k);
      }
    } else if (k.indexOf('rl:h:') === 0 && k.slice(5) !== thisHour) {
      props.deleteProperty(k);
    } else if (k.indexOf('rl:e:') === 0 && k.slice(5, 13) !== today) {
      props.deleteProperty(k);
    }
  });
}

// ------------------------------------------------------------------ Optional Drive archive
function archive_(blob, ref, folderId) {
  if (!folderId) return;
  try {
    var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
    DriveApp.getFolderById(folderId).createFile(blob.copyBlob().setName(stamp + '_' + ref.slice(0, 8) + '_' + blob.getName()));
  } catch (x) {
    console.error('Archive failed for ' + ref + ': ' + x);
  }
}

// ------------------------------------------------------------------ Email (one branded layout for all forms)
function emailHtml_(mail, ref, submittedAt) {
  var rows = mail.rows.concat([
    ['Submitted', submittedAt],
    ['Reference', ref],
  ]);
  var tr = rows
    .map(function (r, i) {
      var value =
        r[2] === 'email'
          ? '<a href="mailto:' + esc_(r[1]) + '" style="color:#A8520A;">' + esc_(r[1]) + '</a>'
          : esc_(r[1] || '—').replace(/\n/g, '<br>');
      var bg = i % 2 ? BRAND.bg : '#FFFFFF';
      return (
        '<tr>' +
        '<td style="padding:12px 16px;background:' + bg + ';border-bottom:1px solid ' + BRAND.line + ';width:36%;font:600 14px/1.5 Arial,Helvetica,sans-serif;color:' + BRAND.navy + ';vertical-align:top;">' + esc_(r[0]) + '</td>' +
        '<td style="padding:12px 16px;background:' + bg + ';border-bottom:1px solid ' + BRAND.line + ';font:14px/1.5 Arial,Helvetica,sans-serif;color:' + BRAND.text + ';vertical-align:top;word-break:break-word;">' + value + '</td>' +
        '</tr>'
      );
    })
    .join('');
  return (
    '<!DOCTYPE html><html><body style="margin:0;padding:0;background:' + BRAND.bg + ';">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + BRAND.bg + ';"><tr><td align="center" style="padding:24px 12px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#FFFFFF;border:1px solid ' + BRAND.line + ';border-radius:8px;">' +
    // Header
    '<tr><td style="background:' + BRAND.navy + ';padding:24px 28px;border-radius:8px 8px 0 0;">' +
    '<div style="font:700 20px/1.2 Arial,Helvetica,sans-serif;color:#FFFFFF;letter-spacing:1px;">TURBINEER</div>' +
    '<div style="font:12px/1.4 Arial,Helvetica,sans-serif;color:#C9D1DC;">Industrial Services</div>' +
    '</td></tr>' +
    '<tr><td style="height:4px;background:' + BRAND.orange + ';font-size:0;line-height:0;">&nbsp;</td></tr>' +
    // Title
    '<tr><td style="padding:24px 28px 8px;">' +
    '<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#FDEBD8;font:700 11px/1.4 Arial,Helvetica,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#A8520A;">' + esc_(mail.label) + '</span>' +
    '<h1 style="margin:12px 0 4px;font:700 22px/1.3 Arial,Helvetica,sans-serif;color:' + BRAND.navy + ';">' + esc_(mail.title) + '</h1>' +
    '<p style="margin:0;font:15px/1.5 Arial,Helvetica,sans-serif;color:' + BRAND.muted + ';">' + esc_(mail.subtitle[0]) + ': <strong style="color:' + BRAND.text + ';">' + esc_(mail.subtitle[1]) + '</strong></p>' +
    '</td></tr>' +
    // Table
    '<tr><td style="padding:16px 28px 8px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ' + BRAND.line + ';border-collapse:collapse;">' + tr + '</table>' +
    '</td></tr>' +
    '<tr><td style="padding:12px 28px 24px;font:13px/1.6 Arial,Helvetica,sans-serif;color:' + BRAND.muted + ';">' + esc_(mail.note) + '</td></tr>' +
    // Footer
    '<tr><td style="background:' + BRAND.bg + ';padding:18px 28px;border-top:1px solid ' + BRAND.line + ';border-radius:0 0 8px 8px;">' +
    '<div style="font:700 12px/1.5 Arial,Helvetica,sans-serif;color:' + BRAND.navy + ';">TURBINEER INDUSTRIAL SERVICES PRIVATE LIMITED</div>' +
    '<div style="font:12px/1.5 Arial,Helvetica,sans-serif;color:' + BRAND.muted + ';">Global Rotating Equipment Specialists</div>' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>'
  );
}

function plainText_(mail, ref, submittedAt) {
  return [mail.label.toUpperCase() + ' – TURBINEER', '']
    .concat(
      mail.rows.map(function (r) {
        return r[0] + ': ' + (r[1] || '—');
      }),
    )
    .concat(['Submitted: ' + submittedAt, 'Reference: ' + ref, '', mail.note, '', 'TURBINEER INDUSTRIAL SERVICES PRIVATE LIMITED', 'Global Rotating Equipment Specialists'])
    .join('\n');
}

// ------------------------------------------------------------------ Helpers
function fail_(code, message, retryable) {
  var e = new Error(message);
  e.turbineer = true;
  e.code = code;
  e.retryable = !!retryable;
  return e;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Trims, strips control characters and limits length. Untrusted input is escaped again on output. */
function clean_(value, max, multiline) {
  var s = value == null ? '' : String(value);
  s = multiline ? s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') : s.replace(/[\u0000-\u001F\u007F]/g, ' ');
  return s.trim().slice(0, max);
}

function oneLine_(s) {
  return String(s).replace(/[\r\n]+/g, ' ').slice(0, 100);
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function isEmail_(s) {
  return /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[A-Za-z]{2,}$/.test(String(s)) && String(s).length <= 150;
}

function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)
    .slice(0, 8)
    .map(function (b) {
      return ((b & 0xff) + 0x100).toString(16).slice(1);
    })
    .join('');
}

function formatSize_(bytes) {
  return bytes >= 1048576 ? (bytes / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
}
