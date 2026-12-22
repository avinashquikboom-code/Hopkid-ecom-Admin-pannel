import React from 'react';
import { RiLoader4Line } from '@remixicon/react';

interface CustomerCardsProps {
  loading: boolean;
  customers: any[];
  setSelectedTab: React.Dispatch<React.SetStateAction<'OVERVIEW' | 'ORDERS'>>;
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
  setStatusTarget: React.Dispatch<any>;
  setStatusReason: React.Dispatch<React.SetStateAction<string>>;
}

export const CustomerCards: React.FC<CustomerCardsProps> = ({
  loading,
  customers,
  setSelectedTab,
  setSelectedId,
  setStatusTarget,
  setStatusReason,
}) => (
  <div className="space-y-3 md:hidden">
    {loading ? (
      <div className="rounded-2xl border border-line bg-white p-8 text-center">
        <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
      </div>
    ) : customers.length === 0 ? (
      <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-ink-muted">
        No customers found.
      </div>
    ) : (
      customers.map((c) => (
        <div key={c.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-bold text-ink">{c.fullName}</div>
              <div className="text-[11px] text-ink-muted">
                {c.phone} {c.email ? `· ${c.email}` : ''}
              </div>
            </div>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                c.isActive
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {c.isActive ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-surface p-2.5 text-center">
            <div>
              <div className="text-[10px] text-ink-muted">Orders</div>
              <div className="font-extrabold text-ink">{c.totalOrders ?? 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-ink-muted">Spent</div>
              <div className="font-extrabold text-brand-dark">
                ₹{Number(c.totalSpent || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-ink-muted">Loyalty</div>
              <div className="font-extrabold text-amber-600">{c.loyaltyPoints ?? 0}</div>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedTab('OVERVIEW');
                setSelectedId(c.id);
              }}
              className="flex-1 rounded-xl bg-brand py-2 font-bold text-white"
            >
              View Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusTarget(c);
                setStatusReason('');
              }}
              className="rounded-xl border border-line px-3 py-2 font-bold text-ink-muted"
            >
              {c.isActive ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </div>
      ))
    )}
  </div>
);
