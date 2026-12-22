import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const storeSettingsApi = {
  getStoreGeneralSettings: () => apiRequest<ApiEnvelope<any>>('/admin/store-settings/general'),

  updateStoreGeneralSettings: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/general', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  uploadStoreLogo: (file: File, type: 'logo' | 'favicon' = 'logo') => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<any>>(`/admin/store-settings/general/logo?type=${type}`, {
      method: 'POST',
      body: fd,
    });
  },

  removeStoreLogo: (type: 'logo' | 'favicon' = 'logo') =>
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/general/logo?type=${type}`, {
      method: 'DELETE',
    }),

  getPaymentSettings: () =>
    apiRequest<ApiEnvelope<{ methods: any[]; gateways: any[] }>>('/admin/store-settings/payments'),

  updatePaymentGateway: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/payments', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updatePaymentMethod: (methodId: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/store-settings/payments/methods/${encodeURIComponent(methodId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
    ),

  testPaymentGateway: (gatewayId: string) =>
    apiRequest<ApiEnvelope<{ ok: boolean; message: string; gateway: any }>>(
      `/admin/store-settings/payments/gateways/${encodeURIComponent(gatewayId)}/test`,
      { method: 'POST' },
    ),

  getGstSettings: () => apiRequest<ApiEnvelope<any>>('/admin/store-settings/gst'),

  updateGstSettings: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/gst', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getShippingZones: (params: QueryParams = {}) => {
    return apiRequest<ApiEnvelope<{ items: any[]; stats: any }>>(
      `/admin/store-settings/shipping/zones${buildQuery(params)}`,
    );
  },

  createShippingZone: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/shipping/zones', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateShippingZone: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/shipping/zones/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleShippingZoneStatus: (id: string, isActive: boolean) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/store-settings/shipping/zones/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      },
    ),

  deleteShippingZone: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/shipping/zones/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getShippingMethods: () =>
    apiRequest<ApiEnvelope<any[]>>('/admin/store-settings/shipping/methods'),

  updateShippingMethod: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/store-settings/shipping/methods/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
    ),

  getCourierPartners: () =>
    apiRequest<ApiEnvelope<any[]>>('/admin/store-settings/shipping/courier-partners'),

  updateCourierPartner: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/store-settings/shipping/courier-partners/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
    ),

  calculateShipping: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/shipping/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
