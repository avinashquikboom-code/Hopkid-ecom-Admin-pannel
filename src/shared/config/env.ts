/**
 * Build-time configuration. `VITE_API_BASE_URL` is the setting to use;
 * `VITE_API_URL` is still read because the deploy workflow passes both.
 * In development the default is relative, so requests go through the Vite proxy.
 */
const configuredBase =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  (import.meta.env.VITE_API_URL as string | undefined);

export const API_BASE = (
  configuredBase || (import.meta.env.DEV ? '/api/v1' : 'https://api.hopkid.hariharibol.com/api/v1')
).replace(/\/$/, '');

/** Origin that serves uploaded files such as `/uploads/banner.png`. */
export const API_ORIGIN = API_BASE.replace(/\/api\/v1$/, '');
