import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const integrationsApi = {
  getIntegrations: () =>
    apiRequest<ApiEnvelope<{ categories: { id: string; label: string }[]; items: any[] }>>(
      '/admin/ecommerce/integrations',
    ),

  getIntegration: (provider: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/integrations/${encodeURIComponent(provider)}`),

  configureIntegration: (
    provider: string,
    payload: { environment?: 'test' | 'live'; isEnabled?: boolean; config: Record<string, any> },
  ) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/integrations/${encodeURIComponent(provider)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  testIntegration: (provider: string) =>
    apiRequest<ApiEnvelope<{ ok: boolean; message: string; integration: any }>>(
      `/admin/ecommerce/integrations/${encodeURIComponent(provider)}/test`,
      { method: 'POST' },
    ),

  toggleIntegrationStatus: (provider: string, isEnabled: boolean) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/ecommerce/integrations/${encodeURIComponent(provider)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isEnabled }),
      },
    ),
};
