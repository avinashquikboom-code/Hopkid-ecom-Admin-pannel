import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const profileApi = {
  getMe: () => apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me'),

  updateMyProfile: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  uploadMyAvatar: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/avatar', {
      method: 'POST',
      body: fd,
    });
  },

  changeMyPassword: (payload: {
    currentPassword: string;
    newPassword: string;
    revokeOtherSessions: boolean;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getMyActivity: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/me/activity'),

  getMyNotifPrefs: () =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/notifications/preferences'),

  updateMyNotifPrefs: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/notifications/preferences', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getMySessions: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/me/sessions'),

  revokeMySession: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/me/sessions/${id}`, { method: 'DELETE' }),
};
