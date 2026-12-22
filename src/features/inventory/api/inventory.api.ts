import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const inventoryApi = {
  stats: (warehouseId?: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/stats${buildQuery({ warehouseId })}`),

  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/inventory${buildQuery(params)}`),

  lookupBarcode: (barcode: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/barcode/${encodeURIComponent(barcode)}`),

  updateThreshold: (id: string, payload: { lowStockThreshold: number; reorderQuantity?: number }) =>
    apiRequest<ApiEnvelope<any>>(`/admin/inventory/${encodeURIComponent(id)}/threshold`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  listWarehouses: () => apiRequest<ApiEnvelope<any[]>>('/admin/inventory/warehouses'),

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

  receiveStock: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/inventory/receipts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  exportCsv: (params: QueryParams = {}) =>
    apiDownload(`/admin/inventory/export${buildQuery(params)}`),
};
