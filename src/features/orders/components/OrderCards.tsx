import React from 'react';
import {
  RiEyeLine,
  RiFileTextLine,
  RiShoppingBag3Line,
  RiStore2Line,
} from '@remixicon/react';
import { type OrderRow, formatCurrency, STATUS_BADGE, CHANNEL_LABELS } from '../lib/orders';

const PAYMENT_BADGE: Record<string, string> = {
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  REFUNDED: 'bg-slate-100 text-slate-700 border-slate-200',
};

interface OrderCardsProps {
  loading: boolean;
  orders: OrderRow[];
  openOrderDetail: (orderOrId: string | OrderRow) => Promise<void>;
  openAssignDrawer?: (order: OrderRow) => Promise<void>;
  onViewInvoice?: (orderId: string) => Promise<void>;
  canUpdate?: boolean;
}

export const OrderCards: React.FC<OrderCardsProps> = ({
  loading,
  orders,
  openOrderDetail,
  openAssignDrawer,
  onViewInvoice,
  canUpdate = false,
}) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
    {loading ? (
      Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-44 animate-pulse rounded-2xl border border-line bg-white" />
      ))
    ) : orders.length === 0 ? (
      <div className="col-span-full rounded-2xl border border-line bg-white p-8 text-center">
        <RiShoppingBag3Line className="mx-auto h-9 w-9 text-[#949494]" />
        <p className="mt-2 font-brand text-base font-bold text-ink">No orders found</p>
        <p className="mt-1 text-xs text-ink-muted">
          Orders placed on the Website, Customer App, or POS will appear here automatically.
        </p>
      </div>
    ) : (
      orders.map((o) => {
        const payStatus = String(o.paymentStatus || 'PENDING').toUpperCase();
        const canAssign =
          canUpdate &&
          openAssignDrawer &&
          !['CANCELLED', 'DELIVERED', 'REFUNDED', 'RETURNED'].includes(o.status);
        return (
          <div
            key={o.id}
            className="flex flex-col justify-between rounded-2xl border border-line bg-white p-4 shadow-2xs min-w-0"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold text-brand-dark truncate">
                    {o.orderNumber}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ink truncate">
                    {o.customer?.fullName || 'Guest Checkout'}
                  </p>
                  {o.customer?.phone && (
                    <p className="text-[11px] text-ink-muted tabular-nums">{o.customer.phone}</p>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    STATUS_BADGE[o.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {o.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-surface/70 p-2.5 text-xs">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-ink-muted">Channel</span>
                  <p className="font-semibold text-ink truncate">
                    {CHANNEL_LABELS[o.channel] || o.channel}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-semibold uppercase text-ink-muted">Amount</span>
                  <p className="font-extrabold text-ink tabular-nums">
                    {formatCurrency(o.grandTotal)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-ink-muted">Date</span>
                  <p className="font-medium text-ink">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-semibold uppercase text-ink-muted">Payment</span>
                  <div>
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        PAYMENT_BADGE[payStatus] || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {payStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                <RiStore2Line className="h-3.5 w-3.5 shrink-0 text-brand" />
                {o.warehouse?.name ? (
                  <span className="font-semibold text-ink truncate">
                    {o.warehouse.name}
                    {o.warehouse.code ? (
                      <span className="ml-1 font-mono text-[10px] text-ink-muted">
                        ({o.warehouse.code})
                      </span>
                    ) : null}
                  </span>
                ) : (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    Unassigned
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#F2F2F2] pt-2.5 text-xs">
              {canAssign && (
                <button
                  type="button"
                  onClick={() => void openAssignDrawer(o)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-brand px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-dark whitespace-nowrap"
                >
                  <RiStore2Line className="h-3.5 w-3.5" />
                  {o.warehouse?.id ? 'Reassign' : 'Assign Store'}
                </button>
              )}
              <button
                type="button"
                onClick={() => void openOrderDetail(o)}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-mint whitespace-nowrap"
              >
                <RiEyeLine className="h-3.5 w-3.5" />
                View
              </button>
              {onViewInvoice && (
                <button
                  type="button"
                  onClick={() => void onViewInvoice(o.id)}
                  title="View / Print Invoice"
                  aria-label="View / Print Invoice"
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-line bg-white p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
                >
                  <RiFileTextLine className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        );
      })
    )}
  </div>
);
