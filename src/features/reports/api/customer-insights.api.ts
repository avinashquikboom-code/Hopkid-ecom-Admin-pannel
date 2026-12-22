import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const customerInsightsApi = {
  overview: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/overview${buildQuery(params)}`),

  acquisition: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/acquisition${buildQuery(params)}`),

  retention: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/retention${buildQuery(params)}`),

  cohorts: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/cohorts${buildQuery(params)}`),

  segments: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/segments${buildQuery(params)}`),

  segmentCustomers: (id: string, params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/reports/customer-insights/segments/${encodeURIComponent(id)}/customers${buildQuery(params)}`,
    ),

  topCustomers: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/top-customers${buildQuery(params)}`),

  behavior: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/behavior${buildQuery(params)}`),

  geography: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/geography${buildQuery(params)}`),

  channels: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/channels${buildQuery(params)}`),

  engagementAudiences: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/reports/customer-insights/engagement-audiences${buildQuery(params)}`,
    ),

  exportCsv: (params: QueryParams = {}) =>
    apiDownload(`/reports/customer-insights/export${buildQuery(params)}`),
};
