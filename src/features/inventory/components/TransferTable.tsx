import React from 'react';
import { RiLoader4Line } from '@remixicon/react';
import { TRANSFER_BADGE } from '../lib/inventory';

interface TransferTableProps {
  trfLoading: boolean;
  transfers: any[];
  handleTransferAction: (id: string, action: 'submit' | 'receive' | 'cancel') => Promise<void>;
}

export const TransferTable: React.FC<TransferTableProps> = ({
  trfLoading,
  transfers,
  handleTransferAction,
}) => (
  <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
          <tr>
            <th className="px-4 py-3">Transfer #</th>
            <th className="px-4 py-3">Route</th>
            <th className="px-4 py-3">Items</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {trfLoading ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center">
                <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
              </td>
            </tr>
          ) : transfers.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                No stock transfers yet. Click "Transfer Stock" to create one.
              </td>
            </tr>
          ) : (
            transfers.map((trf) => (
              <tr key={trf.id} className="hover:bg-surface">
                <td className="px-4 py-3 font-mono font-bold text-ink">{trf.transferNumber}</td>
                <td className="px-4 py-3 font-semibold text-ink">
                  {trf.sourceWarehouse?.name} → {trf.destinationWarehouse?.name}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {(trf.items || [])
                    .map((i: any) => `${i.variant?.sku} (${i.quantity})`)
                    .join(', ')}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${TRANSFER_BADGE[trf.status] || ''}`}
                  >
                    {trf.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-muted">{trf.reference || '—'}</td>
                <td className="px-4 py-3 text-ink-muted">
                  {new Date(trf.createdAt).toLocaleDateString('en-IN')}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    {trf.status === 'DRAFT' && (
                      <button
                        type="button"
                        onClick={() => handleTransferAction(trf.id, 'submit')}
                        className="rounded-lg bg-brand px-2.5 py-1 font-bold text-white"
                      >
                        Submit
                      </button>
                    )}
                    {(trf.status === 'SUBMITTED' || trf.status === 'IN_TRANSIT') && (
                      <button
                        type="button"
                        onClick={() => handleTransferAction(trf.id, 'receive')}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white"
                      >
                        Receive
                      </button>
                    )}
                    {trf.status !== 'RECEIVED' && trf.status !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() => handleTransferAction(trf.id, 'cancel')}
                        className="rounded-lg border border-rose-200 px-2.5 py-1 font-bold text-rose-600"
                      >
                        Cancel
                      </button>
                    )}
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
