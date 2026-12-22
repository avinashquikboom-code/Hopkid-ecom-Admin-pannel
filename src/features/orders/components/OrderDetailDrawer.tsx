import React from 'react';
import {
  RiShoppingBag3Line,
  RiPrinterLine,
  RiCloseLine,
  RiTruckLine,
  RiTimeLine,
} from '@remixicon/react';
import { type OrderRow, formatCurrency, CHANNEL_LABELS } from '../lib/orders';

interface OrderDetailDrawerProps {
  selectedOrder: OrderRow;
  invoiceLoading: boolean;
  handleViewInvoice: (orderId: string) => Promise<void>;
  closeDetailDrawer: () => void;
  detailLoading: boolean;
  canUpdate: boolean;
  handleStatusUpdate: (e: React.FormEvent<Element>) => Promise<void>;
  nextStatus: string;
  setNextStatus: React.Dispatch<React.SetStateAction<string>>;
  statusNote: string;
  setStatusNote: React.Dispatch<React.SetStateAction<string>>;
  internalNotes: string;
  setInternalNotes: React.Dispatch<React.SetStateAction<string>>;
  updatingStatus: boolean;
}

export const OrderDetailDrawer: React.FC<OrderDetailDrawerProps> = ({
  selectedOrder,
  invoiceLoading,
  handleViewInvoice,
  closeDetailDrawer,
  detailLoading,
  canUpdate,
  handleStatusUpdate,
  nextStatus,
  setNextStatus,
  statusNote,
  setStatusNote,
  internalNotes,
  setInternalNotes,
  updatingStatus,
}) => (
  <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
    <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-xl">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="font-brand text-xl font-bold text-ink">{selectedOrder.orderNumber}</h2>
          <p className="text-xs text-ink-muted">
            {new Date(selectedOrder.createdAt).toLocaleString()} •{' '}
            {CHANNEL_LABELS[selectedOrder.channel] || selectedOrder.channel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={invoiceLoading}
            onClick={() => void handleViewInvoice(selectedOrder.id)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#F5F5F5]"
          >
            <RiPrinterLine className="h-3.5 w-3.5" />
            Invoice
          </button>
          <button
            type="button"
            onClick={closeDetailDrawer}
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
        {detailLoading && (
          <div className="rounded-xl bg-surface p-3 text-center text-ink-muted">
            Refreshing latest order details...
          </div>
        )}

        {/* Customer & Shipping */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-3.5">
            <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Customer
            </p>
            <p className="mt-1 font-bold text-ink">
              {selectedOrder.customer?.fullName || 'Guest Checkout'}
            </p>
            <p className="text-ink-muted">{selectedOrder.customer?.email || '—'}</p>
            <p className="text-ink-muted">{selectedOrder.customer?.phone || '—'}</p>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5">
            <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Delivery &amp; Warehouse
            </p>
            <p className="mt-1 font-semibold text-ink">
              {selectedOrder.warehouse?.name || 'Primary Warehouse'}
            </p>
            {selectedOrder.delivery ? (
              <p className="mt-0.5 flex items-center gap-1 text-brand-dark">
                <RiTruckLine className="h-3.5 w-3.5" />
                {selectedOrder.delivery.status} (
                {selectedOrder.delivery.agentUser?.fullName || 'Agent'})
              </p>
            ) : (
              <p className="text-ink-muted">Not assigned to courier yet</p>
            )}
            {selectedOrder.shippingAddress && (
              <p className="mt-1 text-[11px] text-ink-muted">
                {[
                  selectedOrder.shippingAddress.line1,
                  selectedOrder.shippingAddress.city,
                  selectedOrder.shippingAddress.state,
                  selectedOrder.shippingAddress.postalCode,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Items */}
        <div>
          <h3 className="mb-2 font-bold tracking-wider text-ink-muted uppercase">
            Order Items ({(selectedOrder.items || []).length})
          </h3>
          <div className="divide-y divide-[#F0F0F0] rounded-xl border border-line">
            {(selectedOrder.items || []).map((it: any) => {
              const img = it.variant?.images?.[0] || it.variant?.product?.images?.[0] || null;
              return (
                <div key={it.id} className="flex items-center justify-between gap-3 p-3">
                  <div className="flex items-center gap-3">
                    {img ? (
                      <img
                        src={img}
                        alt={it.productName}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F5F5] text-[#949494]">
                        <RiShoppingBag3Line className="h-4 w-4" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-ink">{it.productName}</p>
                      <p className="text-[11px] text-ink-muted">
                        SKU: {it.sku}
                        {it.variant?.size ? ` • Size: ${it.variant.size}` : ''}
                        {it.variant?.color ? ` • ${it.variant.color}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-ink">{formatCurrency(it.lineTotal)}</p>
                    <p className="text-[11px] text-ink-muted">
                      {it.quantity} × {formatCurrency(it.unitPrice)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Price Breakdown & Payment */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-line p-3.5">
            <p className="font-bold tracking-wider text-ink-muted uppercase">Price Breakdown</p>
            <div className="flex justify-between">
              <span className="text-ink-muted">Subtotal</span>
              <span>{formatCurrency(selectedOrder.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Discount</span>
              <span className="text-emerald-700">
                -{formatCurrency(selectedOrder.discountTotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Tax</span>
              <span>{formatCurrency(selectedOrder.taxTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Shipping</span>
              <span>{formatCurrency(selectedOrder.shippingTotal)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-1.5 font-bold text-ink">
              <span>Final Payable</span>
              <span>{formatCurrency(selectedOrder.grandTotal)}</span>
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-line p-3.5">
            <p className="font-bold tracking-wider text-ink-muted uppercase">Payment Summary</p>
            <div className="flex justify-between">
              <span className="text-ink-muted">Status</span>
              <span className="font-bold">{selectedOrder.paymentStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Amount Paid</span>
              <span className="font-semibold text-emerald-700">
                {formatCurrency(selectedOrder.amountPaid)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Outstanding</span>
              <span className="font-semibold text-rose-700">
                {formatCurrency(selectedOrder.outstandingAmount)}
              </span>
            </div>
            {(selectedOrder.payments || []).slice(0, 2).map((p: any) => (
              <p key={p.id} className="pt-1 text-[11px] text-ink-muted">
                {p.method} ({p.provider || 'Direct'}) • Ref: {p.transactionRef || '—'}
              </p>
            ))}
          </div>
        </div>

        {/* Order Timeline */}
        {Array.isArray(selectedOrder.statusHistory) && selectedOrder.statusHistory.length > 0 && (
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 font-bold tracking-wider text-ink-muted uppercase">
              <RiTimeLine className="h-3.5 w-3.5" />
              Status Timeline
            </h3>
            <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
              {selectedOrder.statusHistory.map((h: any, idx: number) => (
                <div key={idx} className="flex items-start justify-between gap-2 text-[11px]">
                  <div>
                    <span className="font-bold text-ink">
                      {h.from} → {h.to}
                    </span>
                    {h.note && <p className="text-ink-muted">{h.note}</p>}
                  </div>
                  <span className="whitespace-nowrap text-ink-muted">
                    {h.changedAt ? new Date(h.changedAt).toLocaleString() : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status Update Form */}
        {canUpdate && (
          <form
            onSubmit={handleStatusUpdate}
            className="space-y-3 rounded-xl border border-line bg-surface p-4"
          >
            <p className="font-bold tracking-wider text-ink uppercase">Update Order Status</p>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-xs font-bold text-ink"
            >
              <option value={selectedOrder.status}>{selectedOrder.status} (Current)</option>
              {(selectedOrder.allowedTransitions || []).map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder={
                nextStatus === 'CANCELLED'
                  ? 'Cancellation reason (required)...'
                  : 'Status transition note (optional)...'
              }
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs"
            />

            <textarea
              rows={2}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Internal admin notes..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs"
            />

            <button
              type="submit"
              disabled={updatingStatus}
              className="w-full cursor-pointer rounded-xl bg-brand py-2.5 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50"
            >
              {updatingStatus ? 'Updating...' : 'Save Order Update'}
            </button>
          </form>
        )}
      </div>
    </div>
  </div>
);
