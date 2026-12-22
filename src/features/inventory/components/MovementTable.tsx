import React from 'react';
import { RiLoader4Line } from '@remixicon/react';

interface MovementTableProps {
  movLoading: boolean;
  movements: any[];
}

export const MovementTable: React.FC<MovementTableProps> = ({ movLoading, movements }) => (
  <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
          <tr>
            <th className="px-4 py-3">Date & Time</th>
            <th className="px-4 py-3">Product / Variant</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Warehouse</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Change</th>
            <th className="px-4 py-3">Prev → New</th>
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3">Performed By</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {movLoading ? (
            <tr>
              <td colSpan={9} className="px-4 py-10 text-center text-ink-muted">
                <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
              </td>
            </tr>
          ) : movements.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-4 py-10 text-center text-ink-muted">
                No stock movements found for the current filters.
              </td>
            </tr>
          ) : (
            movements.map((m) => (
              <tr key={m.id} className="hover:bg-surface">
                <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                  {new Date(m.createdAt).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 font-bold text-ink">
                  {m.variant?.product?.name}{' '}
                  <span className="font-normal text-ink-muted">({m.variant?.title})</span>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">{m.variant?.sku}</td>
                <td className="px-4 py-3 text-ink-muted">{m.warehouse?.name}</td>
                <td className="px-4 py-3">
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-ink">
                    {m.type}
                  </span>
                </td>
                <td
                  className={`px-4 py-3 font-extrabold ${m.quantityDelta >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}
                >
                  {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                </td>
                <td className="px-4 py-3 font-semibold text-ink-muted">
                  {m.previousQuantity ?? '—'} → <span className="text-ink">{m.balanceAfter}</span>
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {m.referenceId || m.referenceType || '—'}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {m.createdBy?.fullName || m.createdBy?.email || 'System'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
