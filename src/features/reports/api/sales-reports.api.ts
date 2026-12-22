import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const salesReportsApi = {
  overview: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/sales/overview${buildQuery(params)}`),

  trends: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/trends${buildQuery(params)}`),

  channels: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/channels${buildQuery(params)}`),

  products: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/products${buildQuery(params)}`),

  categories: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/categories${buildQuery(params)}`),

  payments: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/payments${buildQuery(params)}`),

  orderStatus: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/order-status${buildQuery(params)}`),

  transactions: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/transactions${buildQuery(params)}`),

  exportCsv: (params: QueryParams = {}) =>
    apiDownload(`/reports/sales/export${buildQuery(params)}`),
};
