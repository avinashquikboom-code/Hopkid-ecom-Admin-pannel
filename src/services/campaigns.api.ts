import { apiRequest } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

const buildQs = (params: Record<string, string | number | boolean | undefined>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

export const campaignsApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/marketing/campaigns/stats'),

  list: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/campaigns${buildQs(params)}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/campaigns/${encodeURIComponent(id)}`),

  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/marketing/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/campaigns/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/campaigns/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  publish: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/campaigns/${encodeURIComponent(id)}/publish`, {
      method: 'PATCH',
    }),

  pause: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/campaigns/${encodeURIComponent(id)}/pause`, {
      method: 'PATCH',
    }),

  archive: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/campaigns/${encodeURIComponent(id)}/archive`, {
      method: 'PATCH',
    }),

  duplicate: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/campaigns/${encodeURIComponent(id)}/duplicate`, {
      method: 'POST',
    }),

  uploadMedia: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<{
      imageUrl: string;
      storageKey: string;
      fileName: string;
      mimeType: string;
      fileSize: number;
    }>>('/admin/marketing/campaigns/upload', {
      method: 'POST',
      body: fd,
    });
  },
};
