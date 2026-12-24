import { apiDownload, apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export const productsApi = {
  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/products${buildQuery(params)}`),
  stats: () => apiRequest<ApiEnvelope<any>>('/admin/products/stats'),
  nextCodes: () => apiRequest<ApiEnvelope<any>>('/admin/products/next-codes'),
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
  exportCsv: (params: QueryParams = {}) =>
    apiDownload(`/admin/products/export${buildQuery(params)}`),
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
      },
    );
  },
  setPrimaryImage: (productId: string, imageId: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}/primary`,
      { method: 'PATCH' },
    ),
  reorderImages: (productId: string, imageIds: string[]) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/images/reorder`,
      {
        method: 'PATCH',
        body: JSON.stringify({ imageIds }),
      },
    ),
  deleteImage: (productId: string, imageId: string) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`,
      { method: 'DELETE' },
    ),

  // Attributes, Sizes & Colors
  listAttributes: () => apiRequest<ApiEnvelope<any[]>>('/admin/products/attributes'),
  createAttribute: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<any>>('/admin/products/attributes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  listSizes: (activeOnly = false) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/products/attributes/sizes${activeOnly ? '?activeOnly=true' : ''}`),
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
  listColors: (activeOnly = false) =>
    apiRequest<ApiEnvelope<any[]>>(`/admin/products/attributes/colors${activeOnly ? '?activeOnly=true' : ''}`),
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
