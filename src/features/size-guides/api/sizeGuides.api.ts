import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';
import { buildQuery, type QueryParams } from '@/shared/api/query';

export type MeasurementUnit = 'INCHES' | 'CM';
export type SizeGuideDisplayType = 'TABLE' | 'IMAGE' | 'BOTH';

export interface SizeGuideColumn {
  id: string;
  columnName: string;
  displayOrder: number;
}

export interface SizeGuideRow {
  id: string;
  sizeLabel: string;
  measurementValues: Record<string, string>;
  displayOrder: number;
}

export interface SizeGuide {
  id: string;
  name: string;
  code: string | null;
  description: string | null;
  genderAgeGroup: string | null;
  measurementUnit: MeasurementUnit;
  displayType: SizeGuideDisplayType;
  imageUrl: string | null;
  mobileImageUrl: string | null;
  instructions: string | null;
  notes: string | null;
  displayOrder: number;
  isActive: boolean;
  columns: SizeGuideColumn[];
  rows: SizeGuideRow[];
  categoryIds: string[];
  subcategoryIds: string[];
  productIds: string[];
  categories?: { id: string; name: string }[];
  subcategories?: { id: string; name: string }[];
  products?: { id: string; name: string }[];
  sizeCount: number;
  createdAt: string;
  updatedAt: string;
}

export const sizeGuidesApi = {
  list: (params: QueryParams = {}) =>
    apiRequest<ApiEnvelope<SizeGuide[]>>(`/admin/size-guides${buildQuery(params)}`),
  getById: (id: string) =>
    apiRequest<ApiEnvelope<SizeGuide>>(`/admin/size-guides/${encodeURIComponent(id)}`),
  create: (payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<SizeGuide>>('/admin/size-guides', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Record<string, any>) =>
    apiRequest<ApiEnvelope<SizeGuide>>(`/admin/size-guides/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, isActive: boolean) =>
    apiRequest<ApiEnvelope<SizeGuide>>(`/admin/size-guides/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  uploadImage: (id: string, file: File, target: 'desktop' | 'mobile' = 'desktop') => {
    const fd = new FormData();
    fd.append('file', file);
    const endpoint = target === 'mobile' ? 'mobile-image' : 'image';
    return apiRequest<ApiEnvelope<SizeGuide & { url: string }>>(
      `/admin/size-guides/${encodeURIComponent(id)}/${endpoint}`,
      { method: 'POST', body: fd },
    );
  },
  removeImage: (id: string, target: 'desktop' | 'mobile' = 'desktop') =>
    apiRequest<ApiEnvelope<SizeGuide>>(
      `/admin/size-guides/${encodeURIComponent(id)}/image?target=${target}`,
      { method: 'DELETE' },
    ),
  delete: (id: string, force = false) =>
    apiRequest<ApiEnvelope<any>>(
      `/admin/size-guides/${encodeURIComponent(id)}${force ? '?force=true' : ''}`,
      { method: 'DELETE' },
    ),
};
