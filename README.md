# Turbineer Industrial Services — Corporate Website (Angular)

Website for **TURBINEER INDUSTRIAL SERVICES PRIVATE LIMITED**: *Global Rotating Equipment Specialists · Specialist Manpower for Critical Rotating Equipment*.

- **Frontend only.** Angular 22 (standalone components, signals, zoneless, SCSS). There is no backend, database or custom server.
- **Forms.** All three forms (Careers with the CV attached, Manpower and General enquiries) are emailed automatically by a free Google Apps Script Web App.
- **Content sources.** `TURBINEER website.PDF` (company profile) and `Turbineer_Final Correction.pdf` (correction guide).

## Commands

```bash
npm install
npm start          # development server → http://localhost:4200
npm run build      # live build → dist/turbineer-web/browser
npm run build:staging   # staging build (stage recipients)
```

## Pages

| Route         | Page |
| ------------- | ---- |
| `/`           | Home: hero, company introduction, equipment expertise, why Turbineer, industries, service approach, careers, Request Manpower |
| `/about`      | About Us: company overview, customer types, equipment specialisation, industries supported, how manpower requirements are handled (and what is included), why Turbineer, commitment |
| `/services`   | Services: Turbine Specialists, Compressor Specialists, Pump Technicians, Mechanical Seal Experts, each with an "Enquire About This Service" link |
| `/industries` | Industries: Power Generation, Oil & Gas, Petrochemical |
| `/careers`    | Careers: opportunities, preferred roles, qualifications, **application form** with CV upload (emailed automatically with the CV attached) |
| `/contact`    | Contact Us: contact details, **manpower enquiry form**, **general enquiry form** |

Links and URLs:
- Any other URL redirects to Home.
- In-page links such as `/services#pump-technicians` scroll to their section, then the address bar is tidied to the plain page URL.
- `/contact?service=turbine|compressor|pump|seal` pre-selects the equipment type in the manpower form.

## Architecture

```
src/
├── environments/               email.config.ts (Apps Script URL + live target), environment.ts, environment.staging.ts, environment.development.ts
├── styles/                     Design system: tokens (palette, Montserrat + Inter), base, buttons, forms, patterns, animations
└── app/
    ├── core/
    │   ├── data/               company.data.ts, industries.data.ts, navigation.data.ts (all website copy)
    │   ├── models/             Typed content interfaces
    │   ├── services/           website-forms.service.ts (Apps Script), seo.ts, breakpoint.ts, viewport-observer.ts
    │   └── layout/             Header (Services dropdown + mobile menu), Footer
    ├── shared/
    │   ├── components/         icon, page-banner, section-heading, industry-card, quote-cta
    │   ├── directives/         appReveal, appCountUp
    │   └── forms/              ScriptSubmission (shared submit flow), ErrorSummary
    └── features/               home, about, services, industries, careers (+ application-form), contact (+ manpower-form, contact-form)
public/                         assets (fonts, logo, photography), sitemap.xml, robots.txt
apps-script/                    Code.gs + appsscript.json (email endpoint for all forms) and its setup guide
```

## Email

All three forms are emailed **automatically** by one free Google Apps Script Web App, `apps-script/Code.gs`, using `GmailApp.sendEmail()`. The visitor never opens an email application. There is no Node or Express server, database or paid service.

| Form | Page | Email subject | Extras |
| ---- | ---- | ------------- | ------ |
| Careers | `/careers` | New Careers Application – *Name* – *Preferred Role* | The **original CV is attached** |
| Manpower enquiry | `/contact` | New Manpower Enquiry – *Company* – TURBINEER | |
| General enquiry | `/contact` | New General Enquiry – *Name* – TURBINEER | |

Each email uses the same branded HTML table and includes the submission date and time and a reference. Reply-To is the visitor.

### Recipients per environment

| Build | Command | Target | Recipient (stored in the Apps Script) |
| ----- | ------- | ------ | ------------------------------------- |
| Local testing | `npm start` | `stage` | rankyoudigitalclient@gmail.com |
| Staging | `npm run build:staging` | `stage` | rankyoudigitalclient@gmail.com |
| Live | `npm run build` | `live` | rankyoudigitalclient@gmail.com (temporary; switch to turbineer_001@outlook.com when the company is ready) |

- The website only knows the public Web App URL (`FORMS_ENDPOINT` in `src/environments/email.config.ts`) and the target name.
- The email addresses live in the script's Script Properties, so the endpoint cannot be used to email anyone else.

### Website side

- `WebsiteFormsService` (`src/app/core/services/website-forms.service.ts`) sends the forms and checks the status of a reference.
- `ScriptSubmission` (`src/app/shared/forms/script-submission.ts`) is the shared submit flow used by all three forms:
  - success is shown **only after the script confirms** the email was sent;
  - each submission has a reference, which retries reuse, so the server never emails it twice;
  - if the browser cannot read the answer, the reference is checked before anything is shown, and nothing is re-sent automatically;
  - on failure, a clear message and **Try Again**;
  - the result is scrolled into view and focused.
- The forms also have a hidden spam field, a minimum fill time, an error summary and field validation.
- Careers adds the CV upload: PDF, DOC or DOCX, up to 5 MB, with filename, Replace and Remove.

Setup, quotas, security and the deployment checklist are in **[apps-script/README.md](apps-script/README.md)**.

## Design system

- **Colours:** navy `#101C2C`, light background `#F4F6F8`, industrial orange `#F28C28`, text `#202B38`, muted text `#667085`. `#A8520A` is used for orange text on light backgrounds, because it meets WCAG AA contrast.
- **Fonts:** Montserrat for headings and Inter for body text and buttons. Both are self-hosted (latin subset, SIL Open Font License).
- **Logo:** the official TURBINEER artwork with a transparent background. The original colours are in the white header; the reversed version is in the navy footer. PNG masters are in `brand-assets/`.

## Images

| Image | Used for | Source |
| ----- | -------- | ------ |
| `services/turbine-rotor.webp` | Turbine Specialists (4:3) | Supplied by the client |
| `industries/power-generation-wind.webp` | Power Generation (3:2) | Supplied by the client |
| `about/turbine-test-bed.webp` | About: company overview (3:2) | Supplied by the client |
| All other photographs | Hero, banners, sections | Public-domain images (mainly U.S. Government works) from Wikimedia Commons |

- The client photos were cropped to remove screenshot borders.
- Images are illustrative. None is presented as Turbineer's own project, facility or staff. Replace them with genuine Turbineer photos when available.
- The client photos are small (553–1502 px wide), so they are used only in cards and split sections, never as full-width banners.

## SEO

- **Per page:** a title, meta description, canonical URL and Open Graph / Twitter tags (`core/services/seo.ts`).
- **Site-wide:** Organization structured data in `index.html`, plus `public/sitemap.xml` and `public/robots.txt`. These use `https://turbineer.vercel.app`; update them if the domain changes.

## Deployment (Vercel)

`vercel.json` sets:
- the build command and output folder (`dist/turbineer-web/browser`);
- single-page-app rewrites, so page refreshes work;
- asset caching and basic security headers.

Connect the repository in Vercel and deploy. No environment variables or keys are needed.
