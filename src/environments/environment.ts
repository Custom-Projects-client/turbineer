import { EMAIL_CONFIG } from './email.config';

/** Production build (`ng build`). */
export const environment = {
  production: true,
  siteUrl: 'https://turbineer.vercel.app',
  email: EMAIL_CONFIG,
};
