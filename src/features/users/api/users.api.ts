import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const usersApi = {
  getAdminUsers: (params = '') =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/users${params ? `?${params}` : ''}`),

  getAdminUser: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}`),

  createAdminUser: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAdminUser: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  setAdminUserStatus: (id: string, isActive: boolean) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),

  revokeAdminUserSessions: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}/revoke-sessions`, {
      method: 'POST',
    }),

  resetAdminUserPassword: (id: string) =>
    apiRequest<ApiEnvelope<{ resetToken: string; expiresInMinutes: number }>>(
      `/admin/ecommerce/users/${id}/reset-password`,
      { method: 'POST' },
    ),

  getRoles: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/roles'),

  createRole: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/roles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateRole: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/roles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteRole: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/roles/${id}`, { method: 'DELETE' }),

  getPermissions: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/permissions'),

  assignRolePermissions: (roleId: string, permissionIds: string[]) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: JSON.stringify({ permissionIds }),
    }),
};
