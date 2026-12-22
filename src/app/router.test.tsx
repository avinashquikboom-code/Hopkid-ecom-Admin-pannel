import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AdminAuthProvider } from '@/features/auth/context/AuthContext';
import { SESSION_KEY, setAccessToken } from '@/shared/api/session';
import { NAV_GROUPS } from './navigation';
import { AppRoutes } from './router';

const navItems = NAV_GROUPS.flatMap((group) => group.items);
const navPaths = navItems.flatMap((item) => [
  ...(item.to ? [item.to] : []),
  ...(item.children ?? []).map((child) => child.to),
]);

const signIn = (role: string, permissions: string[]) => {
  setAccessToken('token');
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ id: '1', name: 'Test Admin', email: 'a@b.co', role, permissions }),
  );
};

const open = (path: string) =>
  render(
    <AdminAuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AdminAuthProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  window.matchMedia ??= vi.fn().mockReturnValue({ matches: true });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  // Every API call fails, as it does when the backend lacks a route.
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{"message":"Route not found"}', { status: 404 })),
  );
});
afterEach(cleanup);

it.each(navPaths)('sidebar link %s opens a page', async (path) => {
  signIn('SUPER_ADMIN', []);
  const { container } = open(path);
  await waitFor(() => expect(container.querySelector('main h1, main h2')).not.toBeNull(), {
    timeout: 5000,
  });
  expect(screen.queryByText('Page not found')).toBeNull();
});

it.each(navItems.filter((item) => item.permission && item.to !== '/'))(
  'hides and blocks $label without $permission',
  async (item) => {
    signIn('STAFF', []);
    open(item.to ?? item.children![0].to);
    expect(await screen.findByText('403 Unauthorized')).toBeTruthy();
  },
);

it('shows a not-found page for an unknown address', async () => {
  signIn('SUPER_ADMIN', []);
  open('/nope');
  expect(await screen.findByText('Page not found')).toBeTruthy();
});

it('shows no sample figures when the dashboard API fails', async () => {
  signIn('SUPER_ADMIN', []);
  const { container } = open('/');
  expect(await screen.findByText('Route not found')).toBeTruthy();
  expect(container.textContent).not.toContain('12,84,560');
});
