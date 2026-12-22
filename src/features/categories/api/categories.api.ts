import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const categoriesApi = {
  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/categories${buildQuery(params)}`),
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/categories/stats'),
  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, isActive: boolean) =>
    apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  uploadImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}/image`, {
      method: 'POST',
      body: fd,
    });
  },
  delete: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  options: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/categories'),
};
