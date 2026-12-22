import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const dataResetApi = {
  getDataResetOverview: () =>
    apiRequest<ApiEnvelope<{ categories: any[]; protectedSummary: any }>>(
      '/admin/ecommerce/data-reset/overview',
    ),

  previewDataReset: (payload: {
    scope: 'SELECTED_MODULES' | 'TEMPORARY_DATA' | 'SELECTED_RECORDS';
    categories: string[];
    selectedIds?: Record<string, string[]>;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/data-reset/preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  executeDataReset: (payload: {
    scope: 'SELECTED_MODULES' | 'TEMPORARY_DATA' | 'SELECTED_RECORDS';
    categories: string[];
    selectedIds?: Record<string, string[]>;
    confirmationPhrase: string;
    backupVerified: boolean;
    backupReference?: string;
    idempotencyKey?: string;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/data-reset/execute', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getDataResetHistory: (page = 1, limit = 20) =>
    apiRequest<ApiEnvelope<any[]>>(
      `/admin/ecommerce/data-reset/history?page=${page}&limit=${limit}`,
    ),

  getDataResetDetails: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/data-reset/history/${encodeURIComponent(id)}`),
};
