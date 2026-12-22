import { API_ORIGIN } from '@/shared/config/env';

/** Turns a stored file path into a full URL. Absolute URLs are returned as they are. */
export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (/^https?:\/\//.test(url)) return url;
  return `${API_ORIGIN}${url}`;
}
