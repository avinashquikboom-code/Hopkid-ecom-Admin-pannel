import { apiRequest, getAccessToken } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

const buildQs = (params: Record<string, string | number | undefined>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

const apiBase = () => (import.meta.env.VITE_API_URL || 'https://api.hopkid.hariharibol.com/api/v1').replace(/\/$/, '');

export const notificationsApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/marketing/notifications/stats'),

  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/notifications${buildQs(params)}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}`),

  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/marketing/notifications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  send: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/send`, {
      method: 'POST',
    }),

  schedule: (id: string, scheduledAt: string, timezone = 'Asia/Kolkata') =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/schedule`, {
      method: 'POST',
      body: JSON.stringify({ scheduledAt, timezone }),
    }),

  cancel: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
    }),

  duplicate: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/duplicate`, {
      method: 'POST',
    }),

  recipients: (id: string, params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/recipients${buildQs(params)}`),

  deliveryLogs: (id: string, params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/delivery-logs${buildQs(params)}`),

  analytics: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/analytics`),

  downloadExportCsv: async (params: Record<string, string | number | undefined> = {}) => {
    const token = getAccessToken();
    const res = await fetch(`${apiBase()}/admin/marketing/notifications/export${buildQs(params)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to export notifications CSV');
    return res.text();
  },
};
