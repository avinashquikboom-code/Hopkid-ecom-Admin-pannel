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

export const stockTransfersApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/inventory/transfers${buildQs(params)}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/transfers/${encodeURIComponent(id)}`),

  create: (payload: {
    sourceWarehouseId: string;
    destinationWarehouseId: string;
    reference?: string;
    notes?: string;
    submitImmediately?: boolean;
    items: Array<{ variantId: string; quantity: number }>;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/inventory/transfers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submit: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/transfers/${encodeURIComponent(id)}/submit`, {
      method: 'PATCH',
    }),

  receive: (id: string, payload: { notes?: string; items?: Array<{ variantId: string; receivedQuantity: number }> } = {}) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/transfers/${encodeURIComponent(id)}/receive`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  cancel: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/transfers/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
    }),
};
