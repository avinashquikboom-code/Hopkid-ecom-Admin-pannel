import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const productReviewsApi = {
  list: (params: QueryParams = {}) => {
    return apiRequest<ApiEnvelope<any[]>>(`/admin/product-reviews${buildQuery(params)}`);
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
