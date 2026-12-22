import React, { useEffect, useState } from 'react';
import { RiCloseLine, RiCheckLine, RiLoader4Line } from '@remixicon/react';
import type { InventoryRow } from '../types';

export const StockDetailsDrawer: React.FC<{
  row: InventoryRow | null;
  onClose: () => void;
  onSaveThreshold: (
    id: string,
    lowStockThreshold: number,
    reorderQuantity: number,
  ) => Promise<void>;
}> = ({ row, onClose, onSaveThreshold }) => {
  const [threshold, setThreshold] = useState('5');
  const [reorderQty, setReorderQty] = useState('10');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!row) return;
    setThreshold(String(row.lowStockThreshold ?? 5));
    setReorderQty(String(row.reorderQuantity ?? 10));
    setSavedMsg(false);
    setError(null);
  }, [row]);

  if (!row) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSaveThreshold(
        row.id,
        Math.max(0, Number(threshold) || 0),
        Math.max(0, Number(reorderQty) || 0),
      );
      setSavedMsg(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save the threshold');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-md">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-ink">Stock Details</h2>
            <p className="text-xs text-ink-muted">{row.variant?.sku}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="text-sm font-bold text-ink">{row.variant?.product?.name}</div>
            <div className="mt-0.5 text-ink-muted">
              Variant: {row.variant?.title} · Warehouse: {row.warehouse?.name}
            </div>
            {row.primaryBarcode && (
              <div className="mt-1 font-mono text-[11px] text-brand">
                Barcode: {row.primaryBarcode}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line p-3">
              <div className="text-[11px] text-ink-muted">On Hand</div>
              <div className="text-lg font-extrabold text-ink">{row.quantityOnHand}</div>
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="text-[11px] text-ink-muted">Reserved</div>
              <div className="text-lg font-extrabold text-amber-600">{row.quantityReserved}</div>
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="text-[11px] text-ink-muted">Available</div>
              <div className="text-lg font-extrabold text-brand-dark">{row.availableQuantity}</div>
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="text-[11px] text-ink-muted">Incoming</div>
              <div className="text-lg font-extrabold text-indigo-600">
                {row.incomingQuantity || 0}
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-3 rounded-2xl border border-line p-4">
            <div className="font-bold text-ink">Low-Stock & Reorder Configuration</div>
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-semibold text-rose-700">
                {error}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-semibold text-ink-muted">
                  Low-Stock Threshold
                </label>
                <input
                  type="number"
                  min={0}
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-ink-muted">
                  Suggested Reorder Qty
                </label>
                <input
                  type="number"
                  min={0}
                  value={reorderQty}
                  onChange={(e) => setReorderQty(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand py-2 font-bold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {saving ? (
                <RiLoader4Line className="h-4 w-4 animate-spin" />
              ) : savedMsg ? (
                <RiCheckLine className="h-4 w-4" />
              ) : null}
              <span>{savedMsg ? 'Threshold Saved' : 'Update Threshold'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
