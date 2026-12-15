# TURBINEER — website

Static HTML website for Turbineer Industrial Services (https://turbineer.vercel.app).
No build step: Vercel serves the `web/` folder as is (see `vercel.json`).

## Files

| Path | What it is |
|---|---|
| `web/index.html` | Entry page (also redirects old URLs such as `/careers` to `/#careers`) |
| `web/app.js`, `web/app.css` | The site: all pages, hash routes (`#about`, `#careers`, `#contact`, `#request-manpower` …) |
| `web/forms.js` | **Form email configuration** — endpoint, target, and how each form maps to the email script |
| `web/assets/images/` | Images (WebP) and brand files |
| `apps-script/` | Google Apps Script that validates and emails the forms (Careers with the CV attached) |
| `scripts/build-web.mjs` | Regenerates `web/app.js`, `app.css` and images from a new HTML prototype export |

## Forms → email

All forms post to the Google Apps Script Web App (`apps-script/Code.gs`). Recipients live in the
script's Script Properties, never in the website.

| Website form | Script form | Notes |
|---|---|---|
| Careers application | `CAREERS` | CV attached (PDF/DOC/DOCX, max 5 MB) |
| Enquire Now (quick enquiry) | `GENERAL_ENQUIRY` | |
| Contact Us | `GENERAL_ENQUIRY` | company, country and service included in the message |
| Request Manpower | `MANPOWER_ENQUIRY` | |

To change the endpoint or target (`live` / `stage`), edit `CONFIG` at the top of `web/forms.js`.

## Run locally

    npx serve web
