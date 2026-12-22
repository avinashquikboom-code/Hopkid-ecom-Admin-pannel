import React from 'react';
import { RiLoader4Line, RiSearchLine } from '@remixicon/react';

interface TransactionsTableProps {
  txnMeta: { page: number; totalPages: number; total: number };
  txnSearch: string;
  setTxnSearch: React.Dispatch<React.SetStateAction<string>>;
  setTxnPage: React.Dispatch<React.SetStateAction<number>>;
  loading: boolean;
  txns: any[];
  txnPage: number;
}

export const TransactionsTable: React.FC<TransactionsTableProps> = ({
  txnMeta,
  txnSearch,
  setTxnSearch,
  setTxnPage,
  loading,
  txns,
  txnPage,
}) => (
  <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
      <h2 className="text-sm font-extrabold text-ink">Sales Transactions ({txnMeta.total})</h2>
      <div className="relative w-64">
        <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
        <input
          value={txnSearch}
          onChange={(e) => {
            setTxnSearch(e.target.value);
            setTxnPage(1);
          }}
          placeholder="Search order # or customer..."
          className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-xs"
        />
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
          <tr>
            <th className="px-4 py-3">Order #</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Channel</th>
            <th className="px-4 py-3">Subtotal</th>
            <th className="px-4 py-3">Discount</th>
            <th className="px-4 py-3">Tax + Ship</th>
            <th className="px-4 py-3">Refund</th>
            <th className="px-4 py-3">Net Amount</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading ? (
            <tr>
              <td colSpan={10} className="px-4 py-8 text-center">
                <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
              </td>
            </tr>
          ) : txns.length === 0 ? (
            <tr>
              <td colSpan={10} className="px-4 py-8 text-center text-ink-muted">
                No transactions found.
              </td>
            </tr>
          ) : (
            txns.map((t) => (
              <tr key={t.id} className="hover:bg-surface">
                <td className="px-4 py-3 font-mono font-bold text-ink">{t.orderNumber}</td>
                <td className="px-4 py-3 text-ink-muted">
                  {new Date(t.createdAt).toLocaleDateString('en-IN')}
                </td>
                <td className="px-4 py-3 font-semibold text-ink">{t.customerName}</td>
                <td className="px-4 py-3 text-ink-muted">{t.channel}</td>
                <td className="px-4 py-3">₹{Number(t.subtotal).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-amber-700">
                  -₹{Number(t.discountTotal).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  ₹{Number(t.taxTotal + t.shippingTotal).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 text-rose-600">
                  ₹{Number(t.refundAmount).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 font-extrabold text-brand-dark">
                  ₹{Number(t.netAmount).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 font-bold text-ink">
                  {t.status} / {t.paymentStatus}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
    <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs">
      <span className="text-ink-muted">
        Page {txnMeta.page} of {txnMeta.totalPages || 1}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={txnPage <= 1}
          onClick={() => setTxnPage((p) => p - 1)}
          className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
        >
          Prev
        </button>
        <button
          type="button"
          disabled={txnPage >= (txnMeta.totalPages || 1)}
          onClick={() => setTxnPage((p) => p + 1)}
          className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  </div>
);
