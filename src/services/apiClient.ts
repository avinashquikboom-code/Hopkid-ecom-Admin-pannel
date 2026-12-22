const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  (import.meta.env.DEV ? '/api/v1' : 'https://api.hopkid.hariharibol.com/api/v1');

const TOKEN_KEY = 'hopkid_admin_access_token';
const REFRESH_KEY = 'hopkid_admin_refresh_token';
const SESSION_KEY = 'hopkid_admin_session';
export const SESSION_EXPIRED_NOTICE_KEY = 'hopkid_session_expired_notice';
export const SESSION_EXPIRED_EVENT = 'hopkid:session-expired';
export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please log in again.';

export function getAccessToken(): string | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    // Older builds could have written a CRM token into this panel's shared
    // storage. CRM and ecommerce use separate tokens, even on the same origin.
    if (token && isCrmToken(token)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return token;
  } catch {
    return null;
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

export function setAccessToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

export function setRefreshToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(REFRESH_KEY, token);
    else localStorage.removeItem(REFRESH_KEY);
  } catch {
    // ignore storage errors
  }
}

let refreshPromise: Promise<string | null> | null = null;
let logoutInProgress = false;

export function clearAuthSessionAndRedirect(message = SESSION_EXPIRED_MESSAGE): void {
  if (logoutInProgress) return;
  logoutInProgress = true;
  setAccessToken(null);
  setRefreshToken(null);
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.setItem(SESSION_EXPIRED_NOTICE_KEY, message);
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, { detail: { message } }));
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }
  setTimeout(() => {
    logoutInProgress = false;
  }, 500);
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) return null;
        const json = await res.json();
        const nextAccess = json?.data?.accessToken;
        const nextRefresh = json?.data?.refreshToken;
        if (!nextAccess) return null;
        setAccessToken(nextAccess);
        if (nextRefresh) setRefreshToken(nextRefresh);
        return nextAccess;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  allowRetry = true
): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (
    res.status === 401 &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/refresh')
  ) {
    if (allowRetry) {
      const renewed = await tryRefreshAccessToken();
      if (renewed) {
        return apiRequest<T>(path, options, false);
      }
    }
    clearAuthSessionAndRedirect(SESSION_EXPIRED_MESSAGE);
    throw new Error(SESSION_EXPIRED_MESSAGE);
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && json?.code === 'SESSION_EXPIRED' && !path.startsWith('/auth/login')) {
      clearAuthSessionAndRedirect(json?.message || SESSION_EXPIRED_MESSAGE);
    }
    const msg =
      json?.message ||
      (Array.isArray(json?.errors) && json.errors[0]?.message) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return json as T;
}

export { API_BASE };
