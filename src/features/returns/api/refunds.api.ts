import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const refundsApi = {
  create: (payload: {
    returnRequestId?: string;
    orderId: string;
    refundAmount: number;
    refundMethod: string;
    idempotencyKey?: string;
    note?: string;
  }) =>
    apiRequest<ApiEnvelope<any>>('/admin/refunds', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  process: (
    id: string,
    payload: { manualConfirmed?: boolean; gatewayRefundId?: string; note?: string } = {},
  ) =>
    apiRequest<ApiEnvelope<any>>(`/admin/refunds/${encodeURIComponent(id)}/process`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
