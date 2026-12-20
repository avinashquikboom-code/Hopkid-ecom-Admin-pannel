import { apiRequest } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

export const refundsApi = {
  list: (params: Record<string, string | number | undefined> = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiRequest<ApiEnvelope<any[]>>(`/admin/refunds${qs ? `?${qs}` : ''}`);
  },
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/refunds/stats'),
  get: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/refunds/${encodeURIComponent(id)}`),
  create: (payload: {
    returnRequestId?: string;
    orderId: string;
    refundAmount: number;
    refundMethod: string;
    idempotencyKey?: string;
    note?: string;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/refunds', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  process: (id: string, payload: { manualConfirmed?: boolean; gatewayRefundId?: string; note?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/refunds/${encodeURIComponent(id)}/process`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  retry: (id: string, payload: { manualConfirmed?: boolean; note?: string } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/refunds/${encodeURIComponent(id)}/retry`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
