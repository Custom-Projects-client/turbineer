/**
 * Website forms configuration — the one place to change it.
 *
 * All three forms (Careers, Manpower enquiry, General enquiry) post to a Google Apps Script
 * Web App (apps-script/Code.gs), which emails them (Careers with the CV attached). The website
 * only sends a target name (stage/live); the recipient addresses are stored in the script
 * (Script Properties), never in the website. Nothing here is secret: the Web App URL is public.
 *
 *   npm start              → target 'stage' → rankyoudigitalclient@gmail.com
 *   npm run build:staging  → target 'stage' → rankyoudigitalclient@gmail.com
 *   npm run build          → target 'live'  → rankyoudigitalclient@gmail.com (temporary; company inbox later: turbineer_001@outlook.com)
 */
export type FormsTarget = 'stage' | 'live';

export interface EmailConfig {
  forms: {
    /** Apps Script → Deploy → Web app URL (ends in /exec). */
    endpoint: string;
    /** Which recipient the script should use (mapped server-side). */
    target: FormsTarget;
  };
}

/** Apps Script Web App URL (deployment "Careers v1"; redeploy new versions under the same deployment). */
export const FORMS_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbx7Axv_xwj74y0m93zePUTFh_lMP5Giin-pp970S3hRgCSJS03FENjzTO_m_ygdJ519/exec';

/** Live website (`npm run build`). */
export const EMAIL_CONFIG: EmailConfig = {
  forms: { endpoint: FORMS_ENDPOINT, target: 'live' },
};
