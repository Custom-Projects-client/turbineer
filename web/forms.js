/**
 * TURBINEER — website forms → email.
 *
 * Every form on the site posts to the Google Apps Script Web App in apps-script/Code.gs,
 * which validates the submission and emails it (Careers with the CV attached).
 * Recipients are stored in the script (Script Properties), never in the website — this file
 * only says which target ('stage' or 'live') to use.
 *
 *   Careers application   → CAREERS            (with CV)
 *   Enquire Now (quick)   → GENERAL_ENQUIRY    (with CV, required)
 *   Contact Us enquiry    → GENERAL_ENQUIRY
 *   Request Manpower      → MANPOWER_ENQUIRY
 *
 * app.js calls window.TurbineerForms.submit(formKey, formData) and expects
 *   { ok: true, mode: 'sent' | 'nocv', reference }  or  { ok: false, error }.
 *   'nocv' = the enquiry was emailed but the script did not confirm the CV attachment.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------- configuration
  var CONFIG = {
    /** Apps Script → Deploy → Web app URL (deployment "Careers v1"). */
    endpoint:
      'https://script.google.com/macros/s/AKfycbx7Axv_xwj74y0m93zePUTFh_lMP5Giin-pp970S3hRgCSJS03FENjzTO_m_ygdJ519/exec',
    /** 'live' → rankyoudigitalclient@gmail.com for now (company inbox later), mapped in the script. */
    target: 'live',
  };

  var VERIFY_ATTEMPTS = 6;
  var VERIFY_INTERVAL_MS = 4000;

  var FIELD_LABELS = {
    fullName: 'Full name', name: 'Name', email: 'Email', phone: 'Phone', location: 'Current location',
    qualification: 'Qualification', experience: 'Years of experience', preferredRole: 'Preferred role',
    equipmentExperience: 'Equipment experience', consent: 'Consent', company: 'Company name',
    industry: 'Industry', equipment: 'Equipment expertise', requiredRole: 'Required job positions',
    headcount: 'Number of resources', siteLocation: 'Project location', startDate: 'Deployment date',
    subject: 'Enquiry type', message: 'Message',
  };

  // ---------------------------------------------------------------- form start times (anti-bot check)
  // The script rejects submissions made within 3 s of opening a form, so we send when the visitor
  // first interacted with the form.
  var pageStart = Date.now();
  document.addEventListener('focusin', function (e) {
    var form = e.target && e.target.closest && e.target.closest('form');
    if (form && !form.__tisStart) form.__tisStart = Date.now();
  });
  function startedAt() {
    var el = document.activeElement;
    var form = el && el.closest && el.closest('form');
    return (form && form.__tisStart) || pageStart;
  }

  // ---------------------------------------------------------------- helpers
  function get(fd, name) {
    var v = fd.get(name);
    return typeof v === 'string' ? v.trim() : '';
  }
  function all(fd, name) {
    return fd.getAll(name).filter(function (v) { return typeof v === 'string' && v.trim(); });
  }
  function cut(s, max) {
    s = String(s || '');
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }
  /** "Label: value" lines for the optional fields that were filled in. */
  function lines(pairs) {
    return pairs.filter(function (p) { return p[1]; }).map(function (p) { return p[0] + ': ' + p[1]; }).join('\n');
  }
  function toBase64(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(',')[1] || ''); };
      r.onerror = function () { reject(r.error); };
      r.readAsDataURL(file);
    });
  }

  // ---------------------------------------------------------------- payloads (match apps-script/Code.gs)
  function careers(fd) {
    var cv = fd.get('cv') || fd.get('cvFile');
    if (!(cv instanceof File) || !cv.size) return Promise.reject(new Error('Please attach your CV.'));
    var extra = lines([
      ['Current / last designation', get(fd, 'designation')],
      ['Current employer', get(fd, 'employer')],
      ['Preferred work location', get(fd, 'preferredLocation')],
      ['Availability', get(fd, 'availability')],
      ['Notice period', get(fd, 'notice')],
      ['Country of residence', get(fd, 'country')],
      ['OEM experience', get(fd, 'oem')],
      ['Technical certifications', get(fd, 'certifications')],
      ['Project experience', get(fd, 'projects')],
    ]);
    var message = [extra, get(fd, 'message')].filter(Boolean).join('\n\n');
    return toBase64(cv).then(function (data) {
      return {
        form: 'CAREERS',
        consent: get(fd, 'consent') === 'yes',
        applicant: {
          fullName: get(fd, 'fullName'),
          email: get(fd, 'email'),
          phone: get(fd, 'phone'),
          location: get(fd, 'location'),
          qualification: get(fd, 'qualification'),
          experience: get(fd, 'experience'),
          preferredRole: get(fd, 'preferredRole'),
          equipmentExperience: cut(all(fd, 'equipment').join(', '), 400),
          message: cut(message, 2000),
        },
        cv: { name: cv.name, type: cv.type, size: cv.size, data: data },
      };
    });
  }

  /** Enquire Now: required CV, sent with the enquiry and attached to the email by the script. */
  function quickEnquiry(fd) {
    var cv = fd.get('cv') || fd.get('cvFile');
    var hasCv = cv instanceof File && cv.size > 0;
    if (!hasCv) return Promise.reject(new Error('Please attach your CV.'));
    var payload = {
      form: 'GENERAL_ENQUIRY',
      enquiry: {
        name: get(fd, 'fullName'),
        email: get(fd, 'email'),
        phone: get(fd, 'mobile'),
        subject: 'Enquire Now – website enquiry',
        message: cut('Qualification: ' + get(fd, 'qualification') +
          '\nCV uploaded: ' + cv.name +
          '\n\nSent from the "Enquire Now" form. Please contact this person on their mobile / WhatsApp number.', 2000),
      },
    };
    return toBase64(cv).then(function (data) {
      payload.cv = { name: cv.name, type: cv.type, size: cv.size, data: data };
      return payload;
    });
  }

  function contact(fd) {
    var details = lines([
      ['Company', get(fd, 'company')],
      ['Country', get(fd, 'country')],
      ['Preferred service', get(fd, 'service')],
    ]);
    return {
      form: 'GENERAL_ENQUIRY',
      enquiry: {
        name: get(fd, 'fullName'),
        email: get(fd, 'email'),
        phone: get(fd, 'phone'),
        subject: cut(get(fd, 'enquiryType') + (get(fd, 'company') ? ' – ' + get(fd, 'company') : ''), 150),
        message: cut([details, get(fd, 'message')].filter(Boolean).join('\n\n'), 2000),
      },
    };
  }

  function manpower(fd) {
    var equipment = all(fd, 'equipment').join(', ');
    var details = lines([
      ['Primary role', get(fd, 'primaryRole')],
      ['Equipment expertise', equipment],
      ['Country', get(fd, 'country')],
      ['Additional requirements', get(fd, 'additional')],
    ]);
    var location = get(fd, 'projectLocation');
    if (get(fd, 'country') && location.indexOf(get(fd, 'country')) === -1) location += ', ' + get(fd, 'country');
    return {
      form: 'MANPOWER_ENQUIRY',
      enquiry: {
        name: get(fd, 'contact'),
        company: get(fd, 'company'),
        email: get(fd, 'email'),
        phone: get(fd, 'phone'),
        industry: cut(get(fd, 'industry'), 60),
        equipment: cut(equipment, 80),
        requiredRole: cut(get(fd, 'positions') + (details ? '\n\n' + details : ''), 1000),
        headcount: get(fd, 'headcount'),
        siteLocation: cut(location, 150),
        startDate: get(fd, 'deploymentDate'),
      },
    };
  }

  var BUILDERS = { careers: careers, enquiry: quickEnquiry, contact: contact, manpower: manpower };

  // ---------------------------------------------------------------- transport
  /** Simple CORS request (text/plain, no preflight) — Apps Script cannot answer a preflight. */
  function post(payload) {
    return fetch(CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  /** JSONP status check: readable cross-origin, used when the POST answer could not be read. */
  function status(ref) {
    return new Promise(function (resolve, reject) {
      var cb = '__tisStatus' + Date.now() + Math.floor(Math.random() * 1e6);
      var s = document.createElement('script');
      var timer = setTimeout(done, 10000, null);
      function done(result) {
        clearTimeout(timer);
        delete window[cb];
        s.remove();
        result && result.ok ? resolve(result.status) : reject(new Error('status unavailable'));
      }
      window[cb] = done;
      s.onerror = function () { done(null); };
      s.src = CONFIG.endpoint + '?action=status&ref=' + encodeURIComponent(ref) + '&callback=' + cb;
      document.head.appendChild(s);
    });
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /** The answer was lost: ask the server about this reference instead of re-sending. */
  function verify(ref, attempt) {
    attempt = attempt || 1;
    return status(ref).catch(function () { return 'unknown'; }).then(function (st) {
      if (st === 'sent') return 'sent';
      if (st === 'failed' || st === 'not_found') return st;
      if (attempt >= VERIFY_ATTEMPTS) return 'uncertain';
      return wait(VERIFY_INTERVAL_MS).then(function () { return verify(ref, attempt + 1); });
    });
  }

  function errorText(res) {
    if (res.code === 'invalid_fields' && res.fields && res.fields.length) {
      return 'Please check: ' + res.fields.map(function (f) { return FIELD_LABELS[f] || f; }).join(', ') + '.';
    }
    return res.message || 'We could not send your submission. Please try again.';
  }

  // ---------------------------------------------------------------- public API
  function submit(formKey, fd) {
    var ref = get(fd, 'reference');
    var build = BUILDERS[formKey];
    if (!build) return Promise.resolve({ ok: false, error: 'Unknown form.' });

    return Promise.resolve()
      .then(function () { return build(fd); })
      .then(function (payload) {
        payload.ref = ref;
        payload.target = CONFIG.target;
        payload.startedAt = startedAt();
        payload.website = ''; // honeypot (always empty for people)
        // Enquire Now: the script can still email an enquiry whose CV it dropped. Only report full
        // success when the script confirms the file was attached ('nocv' tells the visitor otherwise).
        var cvSent = formKey === 'enquiry' && !!payload.cv;
        return post(payload).then(
          function (res) {
            if (res && res.ok) {
              var cvMissing = cvSent && !res.duplicate && !(Number(res.attached) >= 1);
              return { ok: true, mode: cvMissing ? 'nocv' : 'sent', reference: res.ref || ref };
            }
            return { ok: false, error: errorText(res || {}) };
          },
          function () {
            // Request may or may not have reached the server: verify, never re-send.
            return verify(ref).then(function (st) {
              if (st === 'sent') return { ok: true, mode: cvSent ? 'nocv' : 'sent', reference: ref };
              if (st === 'uncertain') {
                return { ok: false, error: 'We could not confirm your submission (reference ' + ref + '). Please email or WhatsApp us before submitting again' };
              }
              return { ok: false, error: 'Your submission did not reach us. Please check your connection and try again' };
            });
          }
        );
      })
      .catch(function (e) {
        return { ok: false, error: (e && e.message) || 'Your CV could not be read. Please choose the file again.' };
      });
  }

  window.TurbineerForms = {
    submit: function (k, fd) {
      // app.js wraps the error in its own sentence, so drop the trailing full stop.
      return submit(k, fd).then(function (r) { if (!r.ok) r.error = String(r.error).replace(/[.\s]+$/, ""); return r; });
    },
    config: CONFIG,
  };
})();
