import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '@/features/auth/api/auth.api';
import { validateIdentifier, validatePassword } from '@/features/auth/lib/validation';
import {
  clearSession,
  getAccessToken,
  SESSION_EXPIRED_EVENT,
  SESSION_EXPIRED_NOTICE_KEY,
  SESSION_KEY,
  setAccessToken,
  setRefreshToken,
} from '@/shared/api/session';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions?: string[];
}

interface AdminAuthContextValue {
  admin: AdminUser | null;
  permissions: string[];
  isAuthenticated: boolean;
  hasPermission: (perm?: string) => boolean;
  refreshPermissions: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function readStoredAdmin(): AdminUser | null {
  // A profile without a token can't load anything, so treat it as signed out.
  if (!getAccessToken()) return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
}

function storeAdmin(admin: AdminUser): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(admin));
  } catch {
    // ignore storage errors
  }
}

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(readStoredAdmin);

  const refreshPermissions = useCallback(async () => {
    if (!getAccessToken()) return;
    try {
      const res = await authApi.getMyPermissions();
      setAdmin((prev) => {
        if (!prev) return prev;
        const next = { ...prev, role: res.data.role, permissions: res.data.permissions };
        storeAdmin(next);
        return next;
      });
    } catch {
      // Keep the last known permissions; the server still checks every request.
    }
  }, []);

  useEffect(() => {
    const onExpired = () => setAdmin(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  // Runs on page load and after login, because the login response may not list permissions.
  const adminId = admin?.id;
  useEffect(() => {
    if (adminId) void refreshPermissions();
  }, [adminId, refreshPermissions]);

  const hasPermission = useCallback(
    (perm?: string) => {
      if (!perm) return true;
      if (!admin) return false;
      if (admin.role === 'SUPER_ADMIN') return true;
      return (admin.permissions || []).includes(perm);
    },
    [admin],
  );

  const login = async (identifier: string, password: string) => {
    const invalid = validateIdentifier(identifier) ?? validatePassword(password);
    if (invalid) return { ok: false, error: invalid };

    try {
      const res = await authApi.login(identifier.trim(), password);
      const { accessToken, refreshToken, user } = res.data;
      setAccessToken(accessToken);
      setRefreshToken(refreshToken || null);
      const adminUser: AdminUser = {
        id: user.id,
        name: user.fullName,
        email: user.email,
        role: user.role,
        permissions: user.permissions || [],
      };
      setAdmin(adminUser);
      storeAdmin(adminUser);
      try {
        sessionStorage.removeItem(SESSION_EXPIRED_NOTICE_KEY);
      } catch {
        // ignore
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Authentication failed.',
      };
    }
  };

  const logout = () => {
    setAdmin(null);
    clearSession();
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        permissions: admin?.permissions || [],
        isAuthenticated: Boolean(admin),
        hasPermission,
        refreshPermissions,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
