import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi } from '@/features/auth/api/auth.api';
import { apiRequest, NETWORK_ERROR_MESSAGE } from './client';
import {
  getAccessToken,
  SESSION_EXPIRED_EVENT,
  SESSION_EXPIRED_MESSAGE,
  setAccessToken,
  setRefreshToken,
} from './session';

const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const onExpired = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, '', '/login');
  fetchMock.mockReset();
  onExpired.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
});

afterEach(() => {
  vi.runAllTimers();
  vi.useRealTimers();
  window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
});

describe('login', () => {
  it('shows the server message for a wrong password', async () => {
    fetchMock.mockResolvedValue(reply(401, { message: 'Invalid username/email or password.' }));
    await expect(authApi.login('admin@hopkid.in', 'wrong-pass')).rejects.toThrow(
      'Invalid username/email or password.',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('shows a connection message when the server is unreachable', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(authApi.login('admin@hopkid.in', 'password')).rejects.toThrow(
      NETWORK_ERROR_MESSAGE,
    );
  });

  it('does not send a leftover token', async () => {
    setAccessToken('old');
    fetchMock.mockResolvedValue(reply(200, { data: {} }));
    await authApi.login('admin@hopkid.in', 'password');
    expect(new Headers(fetchMock.mock.calls[0][1].headers).has('Authorization')).toBe(false);
  });
});

describe('authenticated requests', () => {
  beforeEach(() => {
    setAccessToken('old');
    setRefreshToken('refresh');
  });

  it('renews the token once and retries', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(401, {}))
      .mockResolvedValueOnce(reply(200, { data: { accessToken: 'new', refreshToken: 'next' } }))
      .mockResolvedValueOnce(reply(200, { data: 'ok' }));
    await expect(apiRequest('/admin/products')).resolves.toEqual({ data: 'ok' });
    expect(new Headers(fetchMock.mock.calls[2][1].headers).get('Authorization')).toBe('Bearer new');
  });

  it('ends the session when the refresh token is rejected', async () => {
    fetchMock.mockImplementation(async () => reply(401, {}));
    await expect(apiRequest('/admin/products')).rejects.toThrow(SESSION_EXPIRED_MESSAGE);
    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
  });

  it('keeps the session when the refresh endpoint is failing', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(401, {}))
      .mockResolvedValueOnce(reply(503, { message: 'Service unavailable' }));
    await expect(apiRequest('/admin/products')).rejects.toThrow('Service unavailable');
    expect(onExpired).not.toHaveBeenCalled();
    expect(getAccessToken()).toBe('old');
  });
});
