# Turbineer Industrial Services — Corporate Website (Angular)

Static, fully responsive website for **TURBINEER INDUSTRIAL SERVICES PRIVATE LIMITED** — *Global Rotating Equipment Specialists · Precision Manpower for Critical Rotating Equipment*.

Built with **Angular 22** (standalone components, signals, zoneless change detection, SCSS). The site is static, with one exception: a small serverless function that emails candidate applications, CV attached, to the company. There is no database and no authentication. Content source: `TURBINEER website.PDF` (company profile).

## Getting started

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build → dist/turbineer-web/browser
```

The site is set up for **Cloudflare Pages**, which serves the static build and runs `functions/api/applications.ts`. See *Candidate applications* below.

## Pages (all lazy-loaded)

| Route         | Page                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| `/`           | Home: hero, who we are, equipment expertise, why Turbineer, industries, service approach, engineer and client CTAs |
| `/about`      | Who we are, equipment expertise, technical disciplines, why Turbineer, our commitment                  |
| `/industries` | Power generation, petrochemical plants, oil & gas refineries, specialist manpower                      |
| `/contact`    | Contact details, enquiry types, client / engineer sections, enquiry form, **CV application form**     |

Any other URL redirects to Home. `/contact?enquiry=project|manpower|shutdown|general` pre-selects the enquiry type; `/contact#apply` opens the CV application form.

## Architecture

```
src/
├── styles/                     Design system (tokens, mixins, base, buttons, forms, patterns, animations)
├── app/
│   ├── core/
│   │   ├── data/               Static content: company.data.ts, industries.data.ts, navigation.data.ts
│   │   ├── models/             Typed content interfaces
│   │   ├── services/           ViewportObserver (shared IntersectionObserver)
│   │   └── layout/             Header (mega menu + mobile drawer), Footer
│   ├── shared/
│   │   ├── components/         icon (inline SVG), page-banner, section-heading, industry-card, quote-cta
│   │   └── directives/         appReveal (scroll animations), appCountUp (animated figures)
│   └── features/               home, about, industries, contact
└── public/assets/              Fonts, logo/favicons, photography
```

## Content and images

- All copy comes from the company profile PDF. The figures shown (5 equipment specialisms, 3 industries, 3 disciplines, 13 specialist roles, 5-step approach, 8 welcomed specialisations) are counts of items listed in that profile.
- The photographs are public-domain images (mainly U.S. Government works) from Wikimedia Commons, resized and converted to WebP. They need no attribution, but replacing them with Turbineer's own project photos is recommended.
- The *client enquiry* form validates on the client and only shows a confirmation; nothing is sent yet.
- Logo: the supplied TURBINEER artwork with its white background removed. `brand-assets/` holds transparent PNG masters (original colours for light backgrounds; reversed version for dark ones). The site uses the reversed WebP in the dark header and footer.

## Candidate applications (CV upload → email)

`/contact#apply` posts a multipart form to `POST /api/applications` (`functions/api/applications.ts`, a Cloudflare Pages Function). The function:

- validates every field again on the server, plus the CV: extension, real file signature (PDF, DOC or DOCX) and the 5 MB limit
- blocks spam with a hidden honeypot field, a minimum fill time and a same-origin check
- emails the application through the [Resend](https://resend.com) API. The email is an HTML table with the submission date and time (IST), the CV attached, and Reply-To set to the applicant
- passes an idempotency key, so a retried submission is delivered only once
- stores nothing. The CV exists only in memory during the request

The Angular form shows upload progress, blocks duplicate submits, and shows success **only** after the function confirms the email service accepted the message.

### Go-live checklist

1. Create a Resend account. Add and verify a sending domain, or for testing use `onboarding@resend.dev`, which only delivers to the Resend account's own email address. Then create an API key.
2. Create a Cloudflare Pages project from this repository: build command `npm run build`, output `dist/turbineer-web/browser`. Add these variables:
   - `RESEND_API_KEY` (**secret**)
   - `APPLICATION_TO` = `turbineer_001@outlook.com`
   - `APPLICATION_FROM` = e.g. `Turbineer Careers <careers@your-domain>`
   - optional: `ALLOWED_ORIGINS`
3. Deploy, submit a test application with a CV, and confirm it arrives in the Outlook inbox. Check the junk folder the first time.

Local testing with the real function: copy `.dev.vars.example` to `.dev.vars` and add your Resend API key. Then run two terminals:

```bash
npm run api     # the application email function on http://localhost:8788
npm start       # the site on http://localhost:4200; /api is forwarded to 8788 (proxy.conf.json)
```

Every submission from the local site sends a real email to `APPLICATION_TO`.
