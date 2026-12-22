import React from 'react';
import { RiPrinterLine, RiCloseLine } from '@remixicon/react';
import { type OrderRow, formatCurrency } from '../lib/orders';

interface InvoiceDialogProps {
  invoiceModal: { invoice: any; order: OrderRow };
  setInvoiceModal: React.Dispatch<React.SetStateAction<{ invoice: any; order: OrderRow } | null>>;
}

export const InvoiceDialog: React.FC<InvoiceDialogProps> = ({ invoiceModal, setInvoiceModal }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between border-b border-line pb-4 print:hidden">
        <h3 className="font-brand text-xl font-bold text-ink">
          Tax Invoice — {invoiceModal.invoice.invoiceNumber}
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark"
          >
            <RiPrinterLine className="h-4 w-4" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={() => setInvoiceModal(null)}
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-4 text-xs text-ink">
        <div className="flex justify-between">
          <div>
            <img src="/hopkid-wordmark.png" alt="Hopkid" className="mb-1 h-auto w-28" />
            <p className="text-xs font-bold text-ink">HOPKID RETAIL</p>
            <p className="text-ink-muted">Order #: {invoiceModal.order.orderNumber}</p>
            <p className="text-ink-muted">
              Issued: {new Date(invoiceModal.invoice.issuedAt).toLocaleDateString()}
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold">Billed To:</p>
            <p>{invoiceModal.order.customer?.fullName || 'Guest'}</p>
            <p className="text-ink-muted">{invoiceModal.order.customer?.email || ''}</p>
            <p className="text-ink-muted">{invoiceModal.order.customer?.phone || ''}</p>
          </div>
        </div>

        <table className="w-full border-collapse border border-line text-left">
          <thead>
            <tr className="bg-surface">
              <th className="border border-line px-3 py-2">Item</th>
              <th className="border border-line px-3 py-2">SKU</th>
              <th className="border border-line px-3 py-2 text-right">Qty</th>
              <th className="border border-line px-3 py-2 text-right">Price</th>
              <th className="border border-line px-3 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {(invoiceModal.order.items || []).map((it: any) => (
              <tr key={it.id}>
                <td className="border border-line px-3 py-2">{it.productName}</td>
                <td className="border border-line px-3 py-2 font-mono">{it.sku}</td>
                <td className="border border-line px-3 py-2 text-right">{it.quantity}</td>
                <td className="border border-line px-3 py-2 text-right">
                  {formatCurrency(it.unitPrice)}
                </td>
                <td className="border border-line px-3 py-2 text-right font-semibold">
                  {formatCurrency(it.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(invoiceModal.order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Discount</span>
            <span>-{formatCurrency(invoiceModal.order.discountTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatCurrency(invoiceModal.order.taxTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{formatCurrency(invoiceModal.order.shippingTotal)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-1.5 text-sm font-bold">
            <span>Grand Total</span>
            <span>{formatCurrency(invoiceModal.order.grandTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);
