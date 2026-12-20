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

export const bannersApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/ecommerce/banners/stats'),

  list: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/ecommerce/banners${buildQs(params)}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/banners/${encodeURIComponent(id)}`),

  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/ecommerce/banners', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/banners/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: string, payload: { status?: string; isActive?: boolean }) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/banners/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  reorder: (bannerIds: string[]) =>
    apiRequest<ApiEnvelope<any>>('/ecommerce/banners/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ bannerIds }),
    }),

  duplicate: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/banners/${encodeURIComponent(id)}/duplicate`, {
      method: 'POST',
    }),

  remove: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/banners/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  uploadImage: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<{
      url: string;
      storageKey: string;
      fileName: string;
      mimeType: string;
      fileSize: number;
    }>>('/ecommerce/banners/upload', {
      method: 'POST',
      body: fd,
    });
  },
};
