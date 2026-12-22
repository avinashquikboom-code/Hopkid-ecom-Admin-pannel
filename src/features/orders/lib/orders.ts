export interface OrderRow {
  id: string;
  orderNumber: string;
  channel: string;
  status: string;
  paymentStatus: string;
  subtotal: string | number;
  discountTotal: string | number;
  taxTotal: string | number;
  shippingTotal: string | number;
  grandTotal: string | number;
  amountPaid: number;
  outstandingAmount: number;
  refundedAmount: number;
  allowedTransitions?: string[];
  createdAt: string;
  updatedAt: string;
  customer?: { id: string; fullName: string; email?: string; phone?: string } | null;
  warehouse?: { id: string; code: string; name: string } | null;
  items?: any[];
  payments?: any[];
  invoice?: { id: string; invoiceNumber: string; issuedAt: string } | null;
  delivery?: any | null;
  shippingAddress?: any | null;
  statusHistory?: any[];
  internalNotes?: string | null;
}

export const formatCurrency = (val: string | number | undefined | null) =>
  `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  CONFIRMED: 'bg-sky-50 text-sky-700 border-sky-200',
  PROCESSING: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PACKED: 'bg-violet-50 text-violet-700 border-violet-200',
  SHIPPED: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  OUT_FOR_DELIVERY: 'bg-teal-50 text-teal-700 border-teal-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
  RETURNED: 'bg-orange-50 text-orange-700 border-orange-200',
  REFUNDED: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const CHANNEL_LABELS: Record<string, string> = {
  ECOM_WEB: 'Website',
  ECOM_APP: 'Customer App',
  POS: 'POS',
};
