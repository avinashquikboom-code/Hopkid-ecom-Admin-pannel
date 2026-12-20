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

export const brandsApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/brands${buildQs(params)}`),
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/brands/stats'),
  get: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/brands/${encodeURIComponent(id)}`),
  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/brands', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/brands/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, isActive: boolean) =>
    apiRequest<ApiEnvelope<any>>(`/admin/brands/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  uploadLogo: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<any>>(`/admin/brands/${encodeURIComponent(id)}/logo`, {
      method: 'POST',
      body: fd,
    });
  },
  removeLogo: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/brands/${encodeURIComponent(id)}/logo`, {
      method: 'DELETE',
    }),
  delete: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/brands/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
