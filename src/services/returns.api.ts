import { apiRequest } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

const buildQs = (params: Record<string, string | number | undefined>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

export const returnsApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/returns${buildQs(params)}`),
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/returns/stats'),
  get: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/returns/${encodeURIComponent(id)}`),
  approve: (id: string, payload: { adminNotes?: string; refundAmount?: number } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/returns/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  reject: (id: string, payload: { adminNotes?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/returns/${encodeURIComponent(id)}/reject`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  requestInfo: (id: string, payload: { note?: string; adminNotes?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/returns/${encodeURIComponent(id)}/request-information`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  schedulePickup: (id: string, payload: { pickupScheduledAt?: string; adminNotes?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/returns/${encodeURIComponent(id)}/schedule-pickup`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  receive: (id: string, payload: { adminNotes?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/returns/${encodeURIComponent(id)}/receive`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  completeInspection: (id: string, payload: { adminNotes?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/returns/${encodeURIComponent(id)}/complete-inspection`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  history: (id: string) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/returns/${encodeURIComponent(id)}/history`),
};
