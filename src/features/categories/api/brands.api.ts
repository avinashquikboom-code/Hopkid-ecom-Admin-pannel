import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const brandsApi = {
  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/brands${buildQuery(params)}`),
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/brands/stats'),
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
  delete: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/brands/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  options: () => apiRequest<ApiEnvelope<any[]>>('/brands'),
};
