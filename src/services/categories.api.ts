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

export const categoriesApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/categories${buildQs(params)}`),
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/categories/stats'),
  get: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}`),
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
  createSubcategory: (parentId: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(parentId)}/subcategories`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  uploadImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}/image`, {
      method: 'POST',
      body: fd,
    });
  },
  removeImage: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}/image`, {
      method: 'DELETE',
    }),
  delete: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
