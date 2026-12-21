import { apiRequest } from './apiClient';
import type { ApiEnvelope } from './ecommerceAdminApi';

const buildQs = (params: Record<string, string | number | undefined>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

export const productsApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/products${buildQs(params)}`),
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/products/stats'),
  get: (id: string) => apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(id)}`),
  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, status: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  archive: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  duplicate: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(id)}/duplicate`, {
      method: 'POST',
    }),
  bulkArchive: (ids: string[]) =>
    apiRequest<ApiEnvelope<any>>('/admin/products/bulk-archive', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    }),
  exportUrl: (params: Record<string, string | number | undefined> = {}) => {
    const base = (import.meta.env.VITE_API_URL || 'https://api.hopkid.hariharibol.com/api/v1').replace(/\/$/, '');
    return `${base}/admin/products/export${buildQs(params)}`;
  },

  listImages: (productId: string) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/products/${encodeURIComponent(productId)}/images`),
  uploadImage: (productId: string, file: File, isPrimary = false) => {
    const fd = new FormData();
    fd.append('file', file);
    if (isPrimary) fd.append('isPrimary', 'true');
    return apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(productId)}/images`, {
      method: 'POST',
      body: fd,
    });
  },
  replaceImage: (productId: string, imageId: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`,
      {
        method: 'PATCH',
        body: fd,
      }
    );
  },
  setPrimaryImage: (productId: string, imageId: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}/primary`,
      { method: 'PATCH' }
    ),
  reorderImages: (productId: string, imageIds: string[]) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/images/reorder`,
      {
        method: 'PATCH',
        body: JSON.stringify({ imageIds }),
      }
    ),
  deleteImage: (productId: string, imageId: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`,
      { method: 'DELETE' }
    ),

  createVariant: (productId: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(productId)}/variants`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateVariant: (productId: string, variantId: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    ),
  deleteVariant: (productId: string, variantId: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
      { method: 'DELETE' }
    ),

  lookupBarcode: (barcode: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/barcode/${encodeURIComponent(barcode)}`),
  assignBarcode: (productId: string, payload: { variantId: string; code: string }) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/${encodeURIComponent(productId)}/barcodes`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Attributes, Sizes & Colors
  listAttributes: () => apiRequest<ApiEnvelope<any[]>>('/admin/products/attributes'),
  createAttribute: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/products/attributes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  listSizes: () => apiRequest<ApiEnvelope<any[]>>('/admin/products/attributes/sizes'),
  createSize: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/products/attributes/sizes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSize: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/attributes/sizes/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteSize: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/attributes/sizes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  listColors: () => apiRequest<ApiEnvelope<any[]>>('/admin/products/attributes/colors'),
  createColor: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/products/attributes/colors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateColor: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/attributes/colors/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteColor: (id: string) =>
    apiRequest<ApiEnvelope<any>>(`/admin/products/attributes/colors/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
