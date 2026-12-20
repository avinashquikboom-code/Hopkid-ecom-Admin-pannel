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

export const couponsApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/ecommerce/coupons/stats'),

  list: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/ecommerce/coupons${buildQs({ scope: 'admin', ...params })}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/coupons/${encodeURIComponent(id)}`),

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

  redemptions: (id: string, params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/ecommerce/coupons/${encodeURIComponent(id)}/redemptions${buildQs(params)}`),

  analytics: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/ecommerce/coupons/${encodeURIComponent(id)}/analytics`),

  validate: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/ecommerce/coupons/validate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
