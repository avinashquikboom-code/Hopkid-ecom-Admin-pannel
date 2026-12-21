import { apiRequest, getAccessToken } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

const buildQs = (params: Record<string, string | number | undefined>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

const apiBase = () => (import.meta.env.VITE_API_URL || 'https://api.hopkid.hariharibol.com/api/v1').replace(/\/$/, '');

export const customersApi = {
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/customers/stats'),

  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers${buildQs(params)}`),

  get: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}`),

  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: string, isActive: boolean, reason?: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive, reason }),
    }),

  addresses: (id: string) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers/${encodeURIComponent(id)}/addresses`),

  orders: (id: string, params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers/${encodeURIComponent(id)}/orders${buildQs(params)}`),

  purchaseHistory: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}/purchase-history`),

  loyalty: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/customers/${encodeURIComponent(id)}/loyalty`),

  loyaltyTransactions: (id: string, params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers/${encodeURIComponent(id)}/loyalty/transactions${buildQs(params)}`),

  activity: (id: string) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/customers/${encodeURIComponent(id)}/activity`),

  downloadExportCsv: async (params: Record<string, string | number | undefined> = {}) => {
    const token = getAccessToken();
    const res = await fetch(`${apiBase()}/admin/customers/export${buildQs(params)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to export customers CSV');
    return res.text();
  },
};
