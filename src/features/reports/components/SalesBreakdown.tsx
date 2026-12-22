import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface SalesBreakdownProps {
  channels: any[];
  categoriesData: any[];
  statusData: any[];
  setOrderStatus: React.Dispatch<React.SetStateAction<string>>;
}

export const SalesBreakdown: React.FC<SalesBreakdownProps> = ({
  channels,
  categoriesData,
  statusData,
  setOrderStatus,
}) => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <h2 className="mb-3 text-base font-extrabold text-ink">Channel-Wise Sales</h2>
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={channels}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
            <XAxis dataKey="channel" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
              {channels.map((_, idx) => (
                <Cell
                  key={idx}
                  fill={
                    ['var(--color-brand)', 'var(--color-brand-dark)', 'var(--color-sunshine)'][
                      idx % 3
                    ]
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 space-y-2 text-xs">
        {channels.map((c) => (
          <div
            key={c.channel}
            className="flex items-center justify-between rounded-xl bg-surface px-3 py-2"
          >
            <span className="font-bold text-ink">{c.channel}</span>
            <span className="text-ink-muted">
              {c.orders} orders · {c.unitsSold} units · AOV ₹{c.aov}
            </span>
            <span className="font-extrabold text-brand-dark">
              ₹{Number(c.revenue).toLocaleString('en-IN')} ({c.sharePercent}%)
            </span>
          </div>
        ))}
      </div>
    </div>

    <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <h2 className="mb-3 text-base font-extrabold text-ink">Category-Wise Sales & Order Status</h2>
      <div className="space-y-2 text-xs">
        {categoriesData.length === 0 ? (
          <div className="py-6 text-center text-ink-muted">No category sales in this period.</div>
        ) : (
          categoriesData.slice(0, 6).map((c) => (
            <div key={c.categoryName} className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-ink">{c.categoryName}</span>
                <span className="text-brand-dark">
                  ₹{Number(c.revenue).toLocaleString('en-IN')} ({c.contributionPercent}%)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#F4F4F5]">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${Math.min(c.contributionPercent, 100)}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
      <div className="mt-5">
        <h3 className="mb-2 text-xs font-extrabold uppercase text-ink-muted">
          Order Status Breakdown (Click to filter)
        </h3>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {statusData
            .filter((s) => s.count > 0)
            .map((s) => (
              <button
                key={s.status}
                type="button"
                onClick={() => setOrderStatus(s.status)}
                className="rounded-xl border border-line bg-surface px-2.5 py-1 font-bold text-ink hover:border-brand"
              >
                {s.status}: {s.count} ({s.percentage}%)
              </button>
            ))}
        </div>
      </div>
    </div>
  </div>
);
