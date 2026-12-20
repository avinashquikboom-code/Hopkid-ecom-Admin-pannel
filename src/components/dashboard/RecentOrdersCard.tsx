import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HopkidIcon } from '../common/HopkidIcon';
import type { OrderBadgeStatus, RecentOrder } from '../../types/dashboard';

interface RecentOrdersCardProps {
  orders: RecentOrder[];
  loading?: boolean;
}

const STATUS_BADGE_CLASS: Record<OrderBadgeStatus, string> = {
  Delivered: 'bg-[#E7F8EA] text-[#15803D]',
  Shipped: 'bg-mint text-[#1D4ED8]',
  Processing: 'bg-[#F1F3CD] text-[#B45309]',
  Pending: 'bg-mint text-brand',
  Cancelled: 'bg-[#FFE4D4] text-berry',
};

export const RecentOrdersCard: React.FC<RecentOrdersCardProps> = ({
  orders,
  loading,
}) => {
  const navigate = useNavigate();

  return (
    <section className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-ink">Recent Orders</h2>
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:text-brand-dark"
        >
          View All
          <HopkidIcon name="arrowUpRight" className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="h-[220px] animate-pulse rounded-xl bg-surface" />
      ) : orders.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center rounded-xl bg-surface text-sm text-ink-muted">
          No matching orders found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="pb-3 pr-3">Order ID</th>
                <th className="pb-3 pr-3">Customer</th>
                <th className="pb-3 pr-3">Amount</th>
                <th className="pb-3 pr-3">Status</th>
                <th className="pb-3 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70 text-[13px]">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => navigate('/orders')}
                  className="cursor-pointer transition-colors hover:bg-surface"
                >
                  <td className="py-3 pr-3 font-bold text-brand">{order.id}</td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${order.avatarBg}`}
                      >
                        {order.customerInitials}
                      </span>
                      <span className="font-semibold text-ink">
                        {order.customerName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-3 font-bold text-ink">{order.amount}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE_CLASS[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 text-right text-xs font-medium text-ink-muted">
                    {order.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
