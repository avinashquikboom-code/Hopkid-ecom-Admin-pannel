import { apiRequest } from './apiClient';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: { total: number; page: number; limit: number; totalPages: number };
}

export const ecommerceAdminApi = {
  login: (email: string, password: string) =>
    apiRequest<
      ApiEnvelope<{
        accessToken: string;
        refreshToken: string;
        user: { id: string; email: string; fullName: string; role: string };
      }>
    >('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, deviceName: 'Hopkid Ecom Admin Web' }),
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
  updateOrderStatus: (id: string, payload: { status?: string; internalNotes?: string }) =>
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
};
