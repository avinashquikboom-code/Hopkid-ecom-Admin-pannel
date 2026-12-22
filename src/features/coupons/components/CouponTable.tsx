import React from 'react';
import {
  RiArchiveLine,
  RiDeleteBinLine,
  RiEditLine,
  RiEyeLine,
  RiFileCopyLine,
  RiLoader4Line,
  RiPauseCircleLine,
  RiPlayCircleLine,
} from '@remixicon/react';
import { STATUS_BADGE } from '../lib/coupons';

interface CouponTableProps {
  loading: boolean;
  coupons: any[];
  openDetails: (c: any) => Promise<void>;
  openEdit: (c: any) => void;
  handleAction: (
    id: string,
    action: 'activate' | 'pause' | 'archive' | 'duplicate' | 'delete',
  ) => Promise<void>;
}

export const CouponTable: React.FC<CouponTableProps> = ({
  loading,
  coupons,
  openDetails,
  openEdit,
  handleAction,
}) => (
  <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
          <tr>
            <th className="px-4 py-3">Coupon</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Discount</th>
            <th className="px-4 py-3">Min / Max</th>
            <th className="px-4 py-3">Usage</th>
            <th className="px-4 py-3">Validity</th>
            <th className="px-4 py-3">Channels</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading ? (
            <tr>
              <td colSpan={9} className="px-4 py-10 text-center">
                <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
              </td>
            </tr>
          ) : coupons.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-4 py-10 text-center text-ink-muted">
                No coupons found. Click "Create Coupon" to add one.
              </td>
            </tr>
          ) : (
            coupons.map((c) => (
              <tr key={c.id} className="hover:bg-surface">
                <td className="px-4 py-3">
                  <div className="font-bold text-ink">{c.name}</div>
                  <span className="mt-0.5 inline-block rounded bg-mint px-2 py-0.5 font-mono text-[11px] font-bold text-brand-dark">
                    {c.code}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-muted">{c.type}</td>
                <td className="px-4 py-3 font-extrabold text-ink">
                  {c.type === 'FREE_SHIPPING'
                    ? 'Free Ship'
                    : c.type === 'FIXED' || c.type === 'COUPON'
                      ? `₹${c.discountValue}`
                      : `${c.discountValue}%`}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  ₹{c.minOrderAmount} / {c.maxDiscountAmount ? `₹${c.maxDiscountAmount}` : '∞'}
                </td>
                <td className="px-4 py-3 font-bold text-ink">
                  {c.usedCount} / {c.usageLimit ?? '∞'}
                </td>
                <td className="px-4 py-3 text-[11px] text-ink-muted">
                  {new Date(c.startsAt).toLocaleDateString('en-IN')} →{' '}
                  {new Date(c.endsAt).toLocaleDateString('en-IN')}
                </td>
                <td className="px-4 py-3 text-[11px] text-ink-muted">
                  {(c.channels || []).join(', ')}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ''}`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      title="View Details"
                      onClick={() => void openDetails(c)}
                      className="rounded-lg border border-line p-1.5 hover:bg-surface"
                    >
                      <RiEyeLine className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Edit"
                      onClick={() => openEdit(c)}
                      className="rounded-lg border border-line p-1.5 hover:bg-surface"
                    >
                      <RiEditLine className="h-3.5 w-3.5" />
                    </button>
                    {c.status === 'ACTIVE' ? (
                      <button
                        type="button"
                        title="Pause"
                        onClick={() => void handleAction(c.id, 'pause')}
                        className="rounded-lg border border-amber-200 p-1.5 text-amber-700 hover:bg-amber-50"
                      >
                        <RiPauseCircleLine className="h-3.5 w-3.5" />
                      </button>
                    ) : c.status !== 'ARCHIVED' ? (
                      <button
                        type="button"
                        title="Activate"
                        onClick={() => void handleAction(c.id, 'activate')}
                        className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700 hover:bg-emerald-50"
                      >
                        <RiPlayCircleLine className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      title="Duplicate"
                      onClick={() => void handleAction(c.id, 'duplicate')}
                      className="rounded-lg border border-line p-1.5 hover:bg-surface"
                    >
                      <RiFileCopyLine className="h-3.5 w-3.5" />
                    </button>
                    {c.usedCount === 0 ? (
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => void handleAction(c.id, 'delete')}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <RiDeleteBinLine className="h-3.5 w-3.5" />
                      </button>
                    ) : c.status !== 'ARCHIVED' ? (
                      <button
                        type="button"
                        title="Archive"
                        onClick={() => void handleAction(c.id, 'archive')}
                        className="rounded-lg border border-line p-1.5 text-ink-muted"
                      >
                        <RiArchiveLine className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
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
