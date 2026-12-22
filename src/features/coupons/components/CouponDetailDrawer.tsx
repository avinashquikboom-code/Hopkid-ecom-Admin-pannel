import React from 'react';
import { RiBarChartLine, RiCloseLine } from '@remixicon/react';

interface CouponDetailDrawerProps {
  detailCoupon: any;
  setDetailCoupon: React.Dispatch<any>;
  setDetailTab: React.Dispatch<React.SetStateAction<'OVERVIEW' | 'REDEMPTIONS' | 'ANALYTICS'>>;
  detailTab: 'OVERVIEW' | 'REDEMPTIONS' | 'ANALYTICS';
  redemptions: any[];
  analytics: any;
}

export const CouponDetailDrawer: React.FC<CouponDetailDrawerProps> = ({
  detailCoupon,
  setDetailCoupon,
  setDetailTab,
  detailTab,
  redemptions,
  analytics,
}) => (
  <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
    <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-xl">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="text-base font-extrabold text-ink">{detailCoupon.name}</h2>
          <span className="font-mono text-xs font-bold text-brand-dark">{detailCoupon.code}</span>
        </div>
        <button type="button" onClick={() => setDetailCoupon(null)}>
          <RiCloseLine className="h-5 w-5" />
        </button>
      </div>
      <div className="flex gap-2 border-b border-line px-5 py-2 text-xs">
        {(['OVERVIEW', 'REDEMPTIONS', 'ANALYTICS'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setDetailTab(t)}
            className={`rounded-xl px-3 py-1.5 font-bold ${detailTab === t ? 'bg-brand text-white' : 'text-ink-muted'}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-5 text-xs">
        {detailTab === 'OVERVIEW' ? (
          <div className="space-y-2 rounded-2xl border border-line p-4 text-ink-muted">
            <div>
              Type: <span className="font-bold text-ink">{detailCoupon.type}</span>
            </div>
            <div>
              Status: <span className="font-bold text-ink">{detailCoupon.status}</span>
            </div>
            <div>
              Used:{' '}
              <span className="font-bold text-ink">
                {detailCoupon.usedCount} / {detailCoupon.usageLimit ?? 'Unlimited'}
              </span>
            </div>
            <div>
              Channels:{' '}
              <span className="font-bold text-ink">{(detailCoupon.channels || []).join(', ')}</span>
            </div>
            <div>
              Valid:{' '}
              <span className="text-ink">
                {new Date(detailCoupon.startsAt).toLocaleString('en-IN')} →{' '}
                {new Date(detailCoupon.endsAt).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        ) : detailTab === 'REDEMPTIONS' ? (
          redemptions.length === 0 ? (
            <div className="rounded-xl border border-line p-6 text-center text-ink-muted">
              No redemptions recorded yet.
            </div>
          ) : (
            <div className="space-y-2">
              {redemptions.map((r) => (
                <div key={r.id} className="flex justify-between rounded-xl border border-line p-3">
                  <div>
                    <div className="font-bold text-ink">
                      {r.channel} · {r.status}
                    </div>
                    <div className="text-ink-muted">
                      {new Date(r.redeemedAt).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="font-extrabold text-brand-dark">
                    -₹{Number(r.discountAmount).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : analytics ? (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line p-3">
              <div className="text-ink-muted">Total Redemptions</div>
              <div className="mt-1 flex items-center gap-1 text-lg font-extrabold">
                <RiBarChartLine className="h-4 w-4 text-brand" />
                {analytics.totalRedemptions}
              </div>
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="text-ink-muted">Total Discount Given</div>
              <div className="mt-1 text-lg font-extrabold text-brand-dark">
                ₹{Number(analytics.totalDiscountGiven).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="text-ink-muted">Avg Discount / Order</div>
              <div className="mt-1 text-lg font-extrabold">
                ₹{Number(analytics.averageDiscountPerOrder).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="text-ink-muted">Remaining Usage</div>
              <div className="mt-1 text-lg font-extrabold">{analytics.remainingUsage ?? '∞'}</div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  </div>
);
