import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const customersApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/customers/stats'),

  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers${buildQuery(params)}`),

  get: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}`),

  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: string, isActive: boolean, reason?: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive, reason }),
    }),

  addresses: (id: string) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers/${encodeURIComponent(id)}/addresses`),

  orders: (id: string, params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/admin/customers/${encodeURIComponent(id)}/orders${buildQuery(params)}`,
    ),

  purchaseHistory: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}/purchase-history`),

  loyalty: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}/loyalty`),

  loyaltyTransactions: (id: string, params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/admin/customers/${encodeURIComponent(id)}/loyalty/transactions${buildQuery(params)}`,
    ),

  activity: (id: string) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers/${encodeURIComponent(id)}/activity`),

  exportCsv: (params: QueryParams = {}) =>
    apiDownload(`/admin/customers/export${buildQuery(params)}`),
};
