import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '@/features/auth/context/AuthContext';

export const RequireAdminAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAdminAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

/** Layout route: renders its child routes only when the admin has the permission. */
export const RequirePermission: React.FC<{ permission: string }> = ({ permission }) => {
  const { hasPermission } = useAdminAuth();
  if (!hasPermission(permission)) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center shadow-2xs">
        <p className="text-3xl font-extrabold text-[#DB1215]">403 Unauthorized</p>
        <p className="mt-2 text-sm text-ink-muted">
          You do not have permission (<span className="font-mono">{permission}</span>) to access
          this module.
        </p>
      </div>
    );
  }
  return <Outlet />;
};
