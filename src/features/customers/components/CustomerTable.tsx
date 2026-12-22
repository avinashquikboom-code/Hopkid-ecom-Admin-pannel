import React from 'react';
import { RiAwardLine, RiEyeLine, RiLoader4Line } from '@remixicon/react';

interface CustomerTableProps {
  loading: boolean;
  customers: any[];
  setSelectedTab: React.Dispatch<React.SetStateAction<'OVERVIEW' | 'ORDERS'>>;
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
  setStatusTarget: React.Dispatch<any>;
  setStatusReason: React.Dispatch<React.SetStateAction<string>>;
}

export const CustomerTable: React.FC<CustomerTableProps> = ({
  loading,
  customers,
  setSelectedTab,
  setSelectedId,
  setStatusTarget,
  setStatusReason,
}) => (
  <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
          <tr>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Phone & Email</th>
            <th className="px-4 py-3">Orders</th>
            <th className="px-4 py-3">Total Spent</th>
            <th className="px-4 py-3">Loyalty</th>
            <th className="px-4 py-3">Last Order</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center">
                <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
              </td>
            </tr>
          ) : customers.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-ink-muted">
                No customers match the current filters.
              </td>
            </tr>
          ) : (
            customers.map((c) => (
              <tr key={c.id} className="hover:bg-surface">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-xs font-extrabold text-brand-dark">
                      {(c.fullName || 'C').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-ink">{c.fullName}</div>
                      <div className="font-mono text-[10px] text-ink-muted">
                        {c.customerCode || c.id.slice(0, 8)}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-ink">{c.phone}</div>
                  <div className="text-[11px] text-ink-muted">{c.email || '—'}</div>
                </td>
                <td className="px-4 py-3 font-extrabold text-ink">{c.totalOrders ?? 0}</td>
                <td className="px-4 py-3 font-extrabold text-brand-dark">
                  ₹{Number(c.totalSpent || 0).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 font-bold text-amber-700">
                    <RiAwardLine className="h-3.5 w-3.5" />
                    {c.loyaltyPoints ?? 0}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString('en-IN') : '—'}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      c.isActive
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {c.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTab('OVERVIEW');
                        setSelectedId(c.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 font-bold text-ink hover:bg-mint"
                    >
                      <RiEyeLine className="h-3.5 w-3.5" />
                      <span>Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTab('ORDERS');
                        setSelectedId(c.id);
                      }}
                      className="rounded-lg border border-line px-2.5 py-1 font-bold text-ink-muted hover:bg-surface"
                    >
                      Orders
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusTarget(c);
                        setStatusReason('');
                      }}
                      className={`rounded-lg border px-2.5 py-1 font-bold ${
                        c.isActive
                          ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                          : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
