import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getAccessToken,
  SESSION_EXPIRED_EVENT,
  SESSION_EXPIRED_NOTICE_KEY,
  setAccessToken,
  setRefreshToken,
} from '../services/apiClient';
import { validateIdentifier, validatePassword } from '../utils/authValidation';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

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

const STORAGE_KEY = 'hopkid_admin_session';

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [admin, setAdmin] = useState<AdminUser | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as AdminUser;
    } catch {
      // ignore storage error
    }
    return null;
  });

  const refreshPermissions = useCallback(async () => {
    if (!getAccessToken()) return;
    try {
      const res = await ecommerceAdminApi.getMyPermissions();
      setAdmin((prev) => {
        if (!prev) return prev;
        const next = { ...prev, role: res.data.role, permissions: res.data.permissions };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    } catch {
      // ignore transient refresh failure
    }
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setAdmin(null);
      setAccessToken(null);
      setRefreshToken(null);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    if (admin && getAccessToken()) {
      void refreshPermissions();
    }
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const hasPermission = useCallback(
    (perm?: string) => {
      if (!perm) return true;
      if (!admin) return false;
      if (admin.role === 'SUPER_ADMIN') return true;
      return (admin.permissions || []).includes(perm);
    },
    [admin]
  );

  const login = async (identifier: string, password: string) => {
    const invalid = validateIdentifier(identifier) ?? validatePassword(password);
    if (invalid) return { ok: false, error: invalid };

    try {
      const res = await ecommerceAdminApi.login(identifier.trim(), password);
      const { accessToken, refreshToken, user } = res.data;
      setAccessToken(accessToken);
      if (refreshToken) setRefreshToken(refreshToken);
      const adminUser: AdminUser = {
        id: user.id,
        name: user.fullName,
        email: user.email,
        role: user.role,
        permissions: (user as any).permissions || [],
      };
      setAdmin(adminUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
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
    setAccessToken(null);
    setRefreshToken(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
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
