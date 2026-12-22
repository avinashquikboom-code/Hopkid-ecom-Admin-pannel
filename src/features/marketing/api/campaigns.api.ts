import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const campaignsApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/marketing/campaigns/stats'),

  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/campaigns${buildQuery(params)}`),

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
    return apiRequest<
      ApiEnvelope<{
        imageUrl: string;
        storageKey: string;
        fileName: string;
        mimeType: string;
        fileSize: number;
      }>
    >('/admin/marketing/campaigns/upload', {
      method: 'POST',
      body: fd,
    });
  },
};
