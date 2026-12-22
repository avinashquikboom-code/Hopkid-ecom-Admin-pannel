export const SESSION_KEY = 'hopkid_admin_session';
export const SESSION_EXPIRED_NOTICE_KEY = 'hopkid_session_expired_notice';
export const SESSION_EXPIRED_EVENT = 'hopkid:session-expired';
export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please log in again.';

const TOKEN_KEY = 'hopkid_admin_access_token';
const REFRESH_KEY = 'hopkid_admin_refresh_token';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Storage can be unavailable (private mode, quota); the session is then in-memory only.
  }
}

function isCrmToken(token: string): boolean {
  try {
    const payload = token.split('.')[1];
    if (!payload) return false;
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
    return JSON.parse(decoded)?.domain === 'CRM';
  } catch {
    return false;
  }
}

export function getAccessToken(): string | null {
  const token = read(TOKEN_KEY);
  // Older builds could have written a CRM token into this panel's shared
  // storage. CRM and ecommerce use separate tokens, even on the same origin.
  if (token && isCrmToken(token)) {
    clearSession();
    return null;
  }
  return token;
}

export const setAccessToken = (token: string | null) => write(TOKEN_KEY, token);
export const getRefreshToken = () => read(REFRESH_KEY);
export const setRefreshToken = (token: string | null) => write(REFRESH_KEY, token);

/** Removes both tokens and the stored admin profile. */
export function clearSession(): void {
  write(TOKEN_KEY, null);
  write(REFRESH_KEY, null);
  write(SESSION_KEY, null);
}

let expiryInProgress = false;

/** Ends the session, tells the app about it, and sends the admin to the login page. */
export function expireSession(message = SESSION_EXPIRED_MESSAGE): void {
  if (expiryInProgress) return;
  expiryInProgress = true;
  clearSession();
  try {
    sessionStorage.setItem(SESSION_EXPIRED_NOTICE_KEY, message);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, { detail: { message } }));
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
  setTimeout(() => {
    expiryInProgress = false;
  }, 500);
}
