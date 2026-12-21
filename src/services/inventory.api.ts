import { apiRequest, getAccessToken } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

const buildQs = (params: Record<string, string | number | boolean | undefined>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

const apiBase = () => (import.meta.env.VITE_API_URL || 'https://api.hopkid.hariharibol.com/api/v1').replace(/\/$/, '');

export const inventoryApi = {
  stats: (warehouseId?: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/stats${buildQs({ warehouseId })}`),

  list: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/inventory${buildQs(params)}`),

  detail: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/${encodeURIComponent(id)}`),

  lookupBarcode: (barcode: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/barcode/${encodeURIComponent(barcode)}`),

  updateThreshold: (id: string, payload: { lowStockThreshold: number; reorderQuantity?: number }) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/${encodeURIComponent(id)}/threshold`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  listWarehouses: () =>
    apiRequest<ApiEnvelope<any[]>>('/admin/inventory/warehouses'),

  createWarehouse: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/inventory/warehouses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateWarehouse: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/warehouses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateWarehouseStatus: (id: string, isActive: boolean) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/warehouses/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),

  listReceipts: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/inventory/receipts${buildQs(params)}`),

  receiveStock: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/inventory/receipts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  downloadExportCsv: async (params: Record<string, string | number | boolean | undefined> = {}) => {
    const token = getAccessToken();
    const res = await fetch(`${apiBase()}/admin/inventory/export${buildQs(params)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to export inventory CSV');
    return res.text();
  },
};
