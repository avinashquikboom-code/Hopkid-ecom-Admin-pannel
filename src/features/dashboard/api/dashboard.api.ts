import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const dashboardApi = {
  getDashboard: (range = '30d') =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/dashboard?range=${encodeURIComponent(range)}`),
};
