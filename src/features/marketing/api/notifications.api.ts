import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const notificationsApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/marketing/notifications/stats'),

  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/notifications${buildQuery(params)}`),

  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/marketing/notifications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  send: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/marketing/notifications/${encodeURIComponent(id)}/send`, {
      method: 'POST',
    }),

  schedule: (id: string, scheduledAt: string, timezone = 'Asia/Kolkata') =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/marketing/notifications/${encodeURIComponent(id)}/schedule`,
      {
        method: 'POST',
        body: JSON.stringify({ scheduledAt, timezone }),
      },
    ),

  cancel: (id: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/marketing/notifications/${encodeURIComponent(id)}/cancel`,
      {
        method: 'PATCH',
      },
    ),

  duplicate: (id: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/marketing/notifications/${encodeURIComponent(id)}/duplicate`,
      {
        method: 'POST',
      },
    ),

  deliveryLogs: (id: string, params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/admin/marketing/notifications/${encodeURIComponent(id)}/delivery-logs${buildQuery(params)}`,
    ),

  analytics: (id: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/marketing/notifications/${encodeURIComponent(id)}/analytics`,
    ),

  exportCsv: (params: QueryParams = {}) =>
    apiDownload(`/admin/marketing/notifications/export${buildQuery(params)}`),
};
