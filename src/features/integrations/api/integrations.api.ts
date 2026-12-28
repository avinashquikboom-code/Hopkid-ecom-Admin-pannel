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

  // Shared WhatsApp Business configuration (single source of truth with CRM Admin)
  getWhatsApp: () =>
    apiRequest<ApiEnvelope<{ config: any }>>('/admin/ecommerce/integrations/whatsapp'),

  saveWhatsApp: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<{ config: any }>>('/admin/ecommerce/integrations/whatsapp', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  testWhatsApp: () =>
    apiRequest<ApiEnvelope<{ success: boolean; message: string; config: any }>>(
      '/admin/ecommerce/integrations/whatsapp/test',
      { method: 'POST', body: JSON.stringify({}) },
    ),

  sendTestWhatsApp: (payload: { countryCode: string; mobile: string }) =>
    apiRequest<ApiEnvelope<{ success: boolean; message: string; messageId?: string | null; to?: string; config: any }>>(
      '/admin/ecommerce/integrations/whatsapp/send-test',
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  // Shared GSTINAPI.in configuration (single source of truth with CRM Admin)
  getGstin: () =>
    apiRequest<ApiEnvelope<{ config: any }>>('/admin/ecommerce/integrations/gstinapi'),

  saveGstin: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<{ config: any }>>('/admin/ecommerce/integrations/gstinapi', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  testGstin: () =>
    apiRequest<ApiEnvelope<{ success: boolean; message: string; config: any }>>(
      '/admin/ecommerce/integrations/gstinapi/test',
      { method: 'POST', body: JSON.stringify({}) },
    ),

  revealGstin: () =>
    apiRequest<ApiEnvelope<{ apiKey: string; source: 'settings' | 'env' | 'none' }>>(
      '/admin/ecommerce/integrations/gstinapi/reveal',
      { method: 'POST', body: JSON.stringify({}) },
    ),

  revealWhatsApp: (field: 'accessToken' | 'webhookVerifyToken' = 'accessToken') =>
    apiRequest<ApiEnvelope<{ value: string; field: string; source: 'settings' | 'env' | 'none' }>>(
      '/admin/ecommerce/integrations/whatsapp/reveal',
      { method: 'POST', body: JSON.stringify({ field }) },
    ),

  revealSecret: (provider: string, field: string) =>
    apiRequest<ApiEnvelope<{ value: string; field: string }>>(
      `/admin/ecommerce/integrations/${encodeURIComponent(provider)}/reveal`,
      { method: 'POST', body: JSON.stringify({ field }) },
    ),
};
