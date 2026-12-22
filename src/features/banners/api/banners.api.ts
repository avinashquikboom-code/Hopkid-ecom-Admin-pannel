import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const bannersApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/ecommerce/banners/stats'),

  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/ecommerce/banners${buildQuery(params)}`),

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
    return apiRequest<
      ApiEnvelope<{
        url: string;
        storageKey: string;
        fileName: string;
        mimeType: string;
        fileSize: number;
      }>
    >('/ecommerce/banners/upload', {
      method: 'POST',
      body: fd,
    });
  },
  featured: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/banners'),
};
