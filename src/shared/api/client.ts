import { API_BASE } from '@/shared/config/env';
import {
  expireSession,
  getAccessToken,
  getRefreshToken,
  SESSION_EXPIRED_MESSAGE,
  setAccessToken,
  setRefreshToken,
} from './session';

export const NETWORK_ERROR_MESSAGE =
  'Could not reach the server. Check your connection and try again.';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiRequestOptions extends RequestInit {
  /**
   * Set for calls made before there is a session, such as login. No token is
   * sent, and a 401 is an ordinary error instead of an expired session.
   */
  anonymous?: boolean;
}

async function send(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE}${path}`, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  const json = await res.json().catch(() => null);
  const message =
    json?.message ||
    (Array.isArray(json?.errors) && json.errors[0]?.message) ||
    `Request failed (${res.status})`;
  return new ApiError(message, res.status, json?.code);
}

let refreshPromise: Promise<string | null> | null = null;

/**
 * Exchanges the refresh token for a new access token. Resolves to null when the
 * server rejects it, and throws when the server is unreachable or failing, so
 * an outage does not sign the admin out.
 */
function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return Promise.resolve(null);

  refreshPromise ??= (async () => {
    try {
      const res = await send('/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (res.status >= 500) throw await toApiError(res);
      if (!res.ok) return null;
      const json = await res.json().catch(() => null);
      const nextAccess: string | undefined = json?.data?.accessToken;
      if (!nextAccess) return null;
      setAccessToken(nextAccess);
      if (json.data.refreshToken) setRefreshToken(json.data.refreshToken);
      return nextAccess;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

async function request(path: string, options: ApiRequestOptions): Promise<Response> {
  const { anonymous = false, ...init } = options;

  const attempt = (token: string | null) => {
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && !(init.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return send(path, { ...init, headers });
  };

  let res = await attempt(anonymous ? null : getAccessToken());

  if (res.status === 401 && !anonymous) {
    const renewed = await refreshAccessToken();
    if (renewed) res = await attempt(renewed);
    if (res.status === 401) {
      expireSession();
      throw new ApiError(SESSION_EXPIRED_MESSAGE, 401, 'SESSION_EXPIRED');
    }
  }

  if (!res.ok) throw await toApiError(res);
  return res;
}

/** Sends a request and returns the parsed JSON body. Throws ApiError on failure. */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const res = await request(path, options);
  return (await res.json().catch(() => ({}))) as T;
}

/** Same as apiRequest, for endpoints that return a file such as a CSV export. */
export async function apiDownload(path: string): Promise<Blob> {
  const res = await request(path, {});
  return res.blob();
}
