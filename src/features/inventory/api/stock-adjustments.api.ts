import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const stockAdjustmentsApi = {
  create: (payload: {
    warehouseId: string;
    variantId: string;
    adjustmentType: string;
    quantity: number;
    reason: string;
    referenceNumber?: string;
    notes?: string;
    allowNegative?: boolean;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/inventory/adjustments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
