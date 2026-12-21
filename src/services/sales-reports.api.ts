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

export const salesReportsApi = {
  overview: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/sales/overview${buildQs(params)}`),

  trends: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/trends${buildQs(params)}`),

  channels: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/channels${buildQs(params)}`),

  products: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/products${buildQs(params)}`),

  categories: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/categories${buildQs(params)}`),

  payments: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/payments${buildQs(params)}`),

  orderStatus: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/order-status${buildQs(params)}`),

  transactions: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/sales/transactions${buildQs(params)}`),

  downloadExportCsv: async (params: Record<string, string | number | undefined> = {}) => {
    const token = getAccessToken();
    const res = await fetch(`${apiBase()}/reports/sales/export${buildQs(params)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to export sales report CSV');
    return res.text();
  },
};
