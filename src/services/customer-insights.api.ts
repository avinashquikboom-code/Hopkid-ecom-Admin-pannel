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

export const customerInsightsApi = {
  overview: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/overview${buildQs(params)}`),

  acquisition: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/acquisition${buildQs(params)}`),

  retention: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/retention${buildQs(params)}`),

  cohorts: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/cohorts${buildQs(params)}`),

  lifetimeValue: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/lifetime-value${buildQs(params)}`),

  segments: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/segments${buildQs(params)}`),

  segmentCustomers: (id: string, params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/segments/${encodeURIComponent(id)}/customers${buildQs(params)}`),

  topCustomers: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/top-customers${buildQs(params)}`),

  behavior: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any>>(`/reports/customer-insights/behavior${buildQs(params)}`),

  geography: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/geography${buildQs(params)}`),

  channels: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/channels${buildQs(params)}`),

  engagementAudiences: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/reports/customer-insights/engagement-audiences${buildQs(params)}`),

  downloadExportCsv: async (params: Record<string, string | number | undefined> = {}) => {
    const token = getAccessToken();
    const res = await fetch(`${apiBase()}/reports/customer-insights/export${buildQs(params)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to export customer insights CSV');
    return res.text();
  },
};
