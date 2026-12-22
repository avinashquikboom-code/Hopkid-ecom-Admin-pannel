import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const ordersApi = {
  getOrders: (params = '') =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/orders${params ? `?${params}` : ''}`),

  getOrderStats: (params = '') =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/orders/stats${params ? `?${params}` : ''}`),

  getOrder: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/orders/${encodeURIComponent(id)}`),

  getOrderInvoice: (id: string) =>
    apiRequest<ApiEnvelope<{ invoice: any; order: any }>>(
      `/admin/ecommerce/orders/${encodeURIComponent(id)}/invoice`,
    ),

  exportCsv: (params = '') =>
    apiDownload(`/admin/ecommerce/orders/export${params ? `?${params}` : ''}`),

  updateOrderStatus: (
    id: string,
    payload: { status?: string; note?: string; reason?: string; internalNotes?: string },
  ) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getAssignableBranches: () =>
    apiRequest<
      ApiEnvelope<Array<{ id: number; code: string; name: string; city?: string | null; type?: string }>>
    >('/admin/ecommerce/orders/branches'),

  assignStore: (id: string, payload: { branchId: number; reason?: string; force?: boolean }) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/orders/${encodeURIComponent(id)}/assign-store`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
