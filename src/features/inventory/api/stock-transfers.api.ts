import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const stockTransfersApi = {
  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/inventory/transfers${buildQuery(params)}`),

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

  receive: (
    id: string,
    payload: {
      notes?: string;
      items?: Array<{ variantId: string; receivedQuantity: number }>;
    } = {},
  ) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/transfers/${encodeURIComponent(id)}/receive`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  cancel: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/transfers/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
    }),
};
