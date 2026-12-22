/** The refund methods the API accepts. */
export const REFUND_METHODS = [
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'UPI', label: 'UPI' },
  { value: 'ORIGINAL_PAYMENT', label: 'Original Payment Method' },
  { value: 'CASH', label: 'Cash' },
  { value: 'STORE_CREDIT', label: 'Store Credit' },
];

export const refundMethodLabel = (method: string): string =>
  REFUND_METHODS.find((m) => m.value === method)?.label ?? method;
