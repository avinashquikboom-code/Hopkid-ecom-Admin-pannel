import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const auditLogsApi = {
  getAuditLogs: (params: QueryParams) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/audit-logs${buildQuery(params)}`),

  getAuditLogStats: (params: { startDate?: string; endDate?: string }) =>
    apiRequest<ApiEnvelope<any>>(`/admin/audit-logs/stats${buildQuery(params)}`),

  getAuditLogFilters: () =>
    apiRequest<
      ApiEnvelope<{
        modules: string[];
        actions: string[];
        statuses: string[];
        users: { id: string; name: string; email: string }[];
      }>
    >('/admin/audit-logs/filters'),

  getAuditLogDetail: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/audit-logs/${encodeURIComponent(id)}`),

  exportCsv: (params: QueryParams) =>
    apiDownload(`/admin/ecommerce/audit-logs/export${buildQuery(params)}`),
};
