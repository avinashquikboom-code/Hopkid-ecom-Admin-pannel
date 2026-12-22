import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const notificationTemplatesApi = {
  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/marketing/templates${buildQuery(params)}`),

  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/marketing/templates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
