import { EmailConfig, FORMS_ENDPOINT } from './email.config';

/** Local testing (`npm start`): every form goes to the STAGE recipient. */
export const environment: { production: boolean; siteUrl: string; email: EmailConfig } = {
  production: false,
  siteUrl: 'https://turbineer.vercel.app',
  email: { forms: { endpoint: FORMS_ENDPOINT, target: 'stage' } },
};
