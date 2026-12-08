import { EmailConfig, FORMS_ENDPOINT } from './email.config';

/** Staging build (`npm run build:staging`): every form goes to the STAGE recipient. */
export const environment: { production: boolean; siteUrl: string; email: EmailConfig } = {
  production: true,
  siteUrl: 'https://turbineer.vercel.app',
  email: { forms: { endpoint: FORMS_ENDPOINT, target: 'stage' } },
};
