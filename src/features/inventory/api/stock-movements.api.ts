import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const stockMovementsApi = {
  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/inventory/movements${buildQuery(params)}`),

  exportCsv: (params: QueryParams = {}) =>
    apiDownload(`/admin/inventory/movements/export${buildQuery(params)}`),
};
