import { apiRequest } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

export const productReviewsApi = {
  list: (params: Record<string, string | number | undefined> = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiRequest<ApiEnvelope<any[]>>(`/admin/product-reviews${qs ? `?${qs}` : ''}`);
  },
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/product-reviews/stats'),
  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/product-reviews/${encodeURIComponent(id)}`),
  approve: (id: string, payload: { adminNotes?: string; isFeatured?: boolean } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/product-reviews/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  reject: (id: string, payload: { adminNotes?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/product-reviews/${encodeURIComponent(id)}/reject`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  flag: (id: string, payload: { adminNotes?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/product-reviews/${encodeURIComponent(id)}/flag`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
