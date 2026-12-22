import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const couponsApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/ecommerce/coupons/stats'),

  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/ecommerce/coupons${buildQuery({ scope: 'admin', ...params })}`,
    ),

  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/ecommerce/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/coupons/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: string, payload: { status?: string; isActive?: boolean }) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/coupons/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  duplicate: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/coupons/${encodeURIComponent(id)}/duplicate`, {
      method: 'POST',
    }),

  remove: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/coupons/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  redemptions: (id: string, params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/ecommerce/coupons/${encodeURIComponent(id)}/redemptions${buildQuery(params)}`,
    ),

  analytics: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/coupons/${encodeURIComponent(id)}/analytics`),
};
