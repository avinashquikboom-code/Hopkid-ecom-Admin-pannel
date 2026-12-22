import { apiRequest } from './apiClient';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: { total: number; page: number; limit: number; totalPages: number };
}

export const ecommerceAdminApi = {
  login: (identifier: string, password: string) =>
    apiRequest<
      ApiEnvelope<{
        accessToken: string;
        refreshToken: string;
        user: { id: string; email: string; fullName: string; role: string };
      }>
    >('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, deviceName: 'Hopkid Ecom Admin Web' }),
    }),

  getDashboard: (range = '30d') =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/dashboard?range=${encodeURIComponent(range)}`),

  getProducts: (params = '') =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/products${params ? `?${params}` : ''}`),
  createProduct: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProduct: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/products/${id}`, { method: 'DELETE' }),

  getCategories: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/categories'),
  createCategory: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCategory: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteCategory: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/categories/${id}`, { method: 'DELETE' }),

  getBrands: () => apiRequest<ApiEnvelope<any[]>>('/brands'),
  createBrand: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/brands', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getOrders: (params = '') =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/orders${params ? `?${params}` : ''}`),
  getOrderStats: (params = '') =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/orders/stats${params ? `?${params}` : ''}`),
  getOrder: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/orders/${encodeURIComponent(id)}`),
  getOrderInvoice: (id: string) =>
    apiRequest<ApiEnvelope<{ invoice: any; order: any }>>(
      `/admin/ecommerce/orders/${encodeURIComponent(id)}/invoice`
    ),
  getOrdersExportUrl: (params = '') => {
    const base = (import.meta.env.VITE_API_URL || 'https://api.hopkid.hariharibol.com/api/v1').replace(/\/$/, '');
    return `${base}/admin/ecommerce/orders/export${params ? `?${params}` : ''}`;
  },
  updateOrderStatus: (
    id: string,
    payload: { status?: string; note?: string; reason?: string; internalNotes?: string }
  ) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getInventory: (params = '') =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/inventory${params ? `?${params}` : ''}`),
  getWarehouses: () => apiRequest<ApiEnvelope<any[]>>('/inventory/warehouses'),
  adjustInventory: (payload: { warehouseId: string; variantId: string; newQuantity: number; note?: string }) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/inventory/adjustments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getInventoryMovements: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/inventory/movements'),

  getCustomers: (search = '') =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getCustomer: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/customers/${id}`),

  getCoupons: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/coupons'),
  createCoupon: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCoupon: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/coupons/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getBanners: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/banners'),
  createBanner: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/banners', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateBanner: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/banners/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getReviews: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/reviews'),
  moderateReview: (id: string, payload: { status?: string; isFeatured?: boolean }) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getReturns: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/returns'),
  updateReturn: (id: string, payload: { status?: string; adminNotes?: string; refundAmount?: number }) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/returns/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // RBAC: Users, Roles, Permissions
  getMyPermissions: () =>
    apiRequest<ApiEnvelope<{ role: string; permissions: string[] }>>('/admin/ecommerce/me/permissions'),

  getAdminUsers: (params = '') =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/users${params ? `?${params}` : ''}`),
  getAdminUser: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}`),
  createAdminUser: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAdminUser: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  setAdminUserStatus: (id: string, isActive: boolean) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  revokeAdminUserSessions: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/users/${id}/revoke-sessions`, { method: 'POST' }),
  resetAdminUserPassword: (id: string) =>
    apiRequest<ApiEnvelope<{ resetToken: string; expiresInMinutes: number }>>(
      `/admin/ecommerce/users/${id}/reset-password`,
      { method: 'POST' }
    ),
  getAdminUserActivity: (id: string) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/users/${id}/activity`),

  getRoles: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/roles'),
  getRole: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/roles/${id}`),
  createRole: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/roles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateRole: (id: string, payload: any) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/roles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteRole: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/roles/${id}`, { method: 'DELETE' }),

  getPermissions: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/permissions'),
  assignRolePermissions: (roleId: string, permissionIds: string[]) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: JSON.stringify({ permissionIds }),
    }),

  // Admin Profile (/me)
  getMe: () => apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me'),
  updateMyProfile: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  uploadMyAvatar: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/avatar', {
      method: 'POST',
      body: fd,
    });
  },
  changeMyPassword: (payload: { currentPassword: string; newPassword: string; revokeOtherSessions: boolean }) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getMyActivity: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/me/activity'),
  getMyNotifPrefs: () => apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/notifications/preferences'),
  updateMyNotifPrefs: (payload: any) =>
    apiRequest<ApiEnvelope<any>>('/admin/ecommerce/me/notifications/preferences', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getMySessions: () => apiRequest<ApiEnvelope<any[]>>('/admin/ecommerce/me/sessions'),
  revokeMySession: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/me/sessions/${id}`, { method: 'DELETE' }),

  // Integrations
  getIntegrations: () =>
    apiRequest<ApiEnvelope<{ categories: { id: string; label: string }[]; items: any[] }>>(
      '/admin/ecommerce/integrations'
    ),
  getIntegration: (provider: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/integrations/${encodeURIComponent(provider)}`),
  configureIntegration: (
    provider: string,
    payload: { environment?: 'test' | 'live'; isEnabled?: boolean; config: Record<string, any> }
  ) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/integrations/${encodeURIComponent(provider)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  testIntegration: (provider: string) =>
    apiRequest<ApiEnvelope<{ ok: boolean; message: string; integration: any }>>(
      `/admin/ecommerce/integrations/${encodeURIComponent(provider)}/test`,
      { method: 'POST' }
    ),
  toggleIntegrationStatus: (provider: string, isEnabled: boolean) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/ecommerce/integrations/${encodeURIComponent(provider)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isEnabled }),
      }
    ),

  // Data Reset
  getDataResetOverview: () =>
    apiRequest<ApiEnvelope<{ categories: any[]; protectedSummary: any }>>(
      '/admin/ecommerce/data-reset/overview'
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
    apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/data-reset/history?page=${page}&limit=${limit}`),
  getDataResetDetails: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/ecommerce/data-reset/history/${encodeURIComponent(id)}`),

  // Audit Logs
  getAuditLogs: (params: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        sp.set(k, String(v));
      }
    });
    const qs = sp.toString();
    return apiRequest<ApiEnvelope<any[]>>(`/admin/ecommerce/audit-logs${qs ? `?${qs}` : ''}`);
  },
  getAuditLogStats: (params: { startDate?: string; endDate?: string }) => {
    const sp = new URLSearchParams();
    if (params.startDate) sp.set('startDate', params.startDate);
    if (params.endDate) sp.set('endDate', params.endDate);
    const qs = sp.toString();
    return apiRequest<ApiEnvelope<any>>(`/admin/audit-logs/stats${qs ? `?${qs}` : ''}`);
  },
  getAuditLogFilters: () =>
    apiRequest<
      ApiEnvelope<{
        modules: string[];
        actions: string[];
        statuses: string[];
        users: { id: string; name: string; email: string }[];
      }>
    >('/admin/audit-logs/filters'),
  getAuditLogDetail: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/audit-logs/${encodeURIComponent(id)}`),
  getAuditLogExportUrl: (params: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        sp.set(k, String(v));
      }
    });
    const qs = sp.toString();
    const base = (import.meta.env.VITE_API_URL || 'https://api.hopkid.hariharibol.com/api/v1').replace(/\/$/, '');
    return `${base}/admin/ecommerce/audit-logs/export${qs ? `?${qs}` : ''}`;
  },

  // Store General Settings
  getStoreGeneralSettings: () =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/general'),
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

  // Payments & GST Settings
  getPaymentSettings: () =>
    apiRequest<ApiEnvelope<{ methods: any[]; gateways: any[] }>>('/admin/store-settings/payments'),
  updatePaymentGateway: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/payments', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updatePaymentMethod: (methodId: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/payments/methods/${encodeURIComponent(methodId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  testPaymentGateway: (gatewayId: string) =>
    apiRequest<ApiEnvelope<{ ok: boolean; message: string; gateway: any }>>(
      `/admin/store-settings/payments/gateways/${encodeURIComponent(gatewayId)}/test`,
      { method: 'POST' }
    ),
  getGstSettings: () =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/gst'),
  updateGstSettings: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/gst', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Shipping Zones, Methods & Couriers
  getShippingZones: (params: Record<string, string | number | undefined> = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiRequest<ApiEnvelope<{ items: any[]; stats: any }>>(
      `/admin/store-settings/shipping/zones${qs ? `?${qs}` : ''}`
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
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/shipping/zones/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  deleteShippingZone: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/shipping/zones/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  getShippingMethods: () =>
    apiRequest<ApiEnvelope<any[]>>('/admin/store-settings/shipping/methods'),
  updateShippingMethod: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/shipping/methods/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getCourierPartners: () =>
    apiRequest<ApiEnvelope<any[]>>('/admin/store-settings/shipping/courier-partners'),
  updateCourierPartner: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/store-settings/shipping/courier-partners/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  calculateShipping: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/store-settings/shipping/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
