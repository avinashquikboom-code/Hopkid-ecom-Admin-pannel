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

export const notificationTemplatesApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/templates${buildQs(params)}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/templates/${encodeURIComponent(id)}`),

  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/marketing/templates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/templates/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/templates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  preview: (id: string, sampleData: Record<string, string> = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/templates/${encodeURIComponent(id)}/preview`, {
      method: 'POST',
      body: JSON.stringify(sampleData),
    }),
};
