import React from 'react';
import { RiShoppingBag3Line } from '@remixicon/react';
import { type OrderRow, formatCurrency, STATUS_BADGE, CHANNEL_LABELS } from '../lib/orders';

interface OrderCardsProps {
  loading: boolean;
  orders: OrderRow[];
  openOrderDetail: (orderOrId: string | OrderRow) => Promise<void>;
}

export const OrderCards: React.FC<OrderCardsProps> = ({ loading, orders, openOrderDetail }) => (
  <div className="space-y-3 md:hidden">
    {loading ? (
      <div className="h-36 animate-pulse rounded-2xl border border-line bg-white" />
    ) : orders.length === 0 ? (
      <div className="rounded-2xl border border-line bg-white p-8 text-center">
        <RiShoppingBag3Line className="mx-auto h-9 w-9 text-[#949494]" />
        <p className="mt-2 font-brand text-base font-bold text-ink">No orders found</p>
      </div>
    ) : (
      orders.map((o) => (
        <div key={o.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs font-bold text-brand-dark">{o.orderNumber}</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">
                {o.customer?.fullName || 'Guest Checkout'}
              </p>
            </div>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                STATUS_BADGE[o.status] || 'bg-slate-100 text-slate-700'
              }`}
            >
              {o.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-muted">
            <span>{CHANNEL_LABELS[o.channel] || o.channel}</span>
            <span className="font-bold text-ink">{formatCurrency(o.grandTotal)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[#F2F2F2] pt-2.5 text-xs">
            <span className="text-ink-muted">{new Date(o.createdAt).toLocaleDateString()}</span>
            <button
              type="button"
              onClick={() => void openOrderDetail(o)}
              className="font-bold text-brand-dark"
            >
              View Order →
            </button>
          </div>
        </div>
      ))
    )}
  </div>
);
