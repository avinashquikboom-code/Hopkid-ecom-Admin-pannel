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

export const stockAdjustmentsApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/inventory/adjustments${buildQs(params)}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/adjustments/${encodeURIComponent(id)}`),

  create: (payload: {
    warehouseId: string;
    variantId: string;
    adjustmentType: string;
    quantity: number;
    reason: string;
    referenceNumber?: string;
    notes?: string;
    allowNegative?: boolean;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/inventory/adjustments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
