import React, { useEffect, useMemo, useState } from 'react';
import {
  RiCloseLine,
  RiAlertLine,
  RiArrowRightLine,
  RiLoader4Line,
  RiExchangeLine,
} from '@remixicon/react';
import type { InventoryRow, WarehouseRow, VariantOption } from '../types';

export const StockTransferDrawer: React.FC<{
  open: boolean;
  initialRow: InventoryRow | null;
  warehouses: WarehouseRow[];
  variants: VariantOption[];
  inventoryRows: InventoryRow[];
  onClose: () => void;
  onSubmit: (payload: {
    sourceWarehouseId: string;
    destinationWarehouseId: string;
    reference?: string;
    notes?: string;
    submitImmediately: boolean;
    items: Array<{ variantId: string; quantity: number }>;
  }) => Promise<void>;
}> = ({ open, initialRow, warehouses, variants, inventoryRows, onClose, onSubmit }) => {
  const [sourceWarehouseId, setSourceWarehouseId] = useState('');
  const [destinationWarehouseId, setDestinationWarehouseId] = useState('');
  const [variantId, setVariantId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submitImmediately, setSubmitImmediately] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const src = initialRow?.warehouseId || warehouses[0]?.id || '';
    const dst = warehouses.find((w) => w.id !== src)?.id || '';
    setSourceWarehouseId(src);
    setDestinationWarehouseId(dst);
    setVariantId(initialRow?.variantId || variants[0]?.id || '');
    setQuantity('1');
    setReference('');
    setNotes('');
    setSubmitImmediately(true);
    setError(null);
  }, [open, initialRow, warehouses, variants]);

  const sourceAvailable = useMemo(() => {
    const found = inventoryRows.find(
      (r) => r.warehouseId === sourceWarehouseId && r.variantId === variantId,
    );
    return found ? found.availableQuantity : 0;
  }, [inventoryRows, sourceWarehouseId, variantId]);

  const destOnHand = useMemo(() => {
    const found = inventoryRows.find(
      (r) => r.warehouseId === destinationWarehouseId && r.variantId === variantId,
    );
    return found ? found.quantityOnHand : 0;
  }, [inventoryRows, destinationWarehouseId, variantId]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !sourceWarehouseId ||
      !destinationWarehouseId ||
      sourceWarehouseId === destinationWarehouseId
    ) {
      setError('Select two different warehouses.');
      return;
    }
    const qty = Number(quantity) || 0;
    if (qty <= 0) {
      setError('Transfer quantity must be at least 1.');
      return;
    }
    if (qty > sourceAvailable) {
      setError(`Quantity exceeds available source stock (${sourceAvailable}).`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        sourceWarehouseId,
        destinationWarehouseId,
        reference: reference.trim() || undefined,
        notes: notes.trim() || undefined,
        submitImmediately,
        items: [{ variantId, quantity: qty }],
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock transfer failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint text-brand">
              <RiExchangeLine className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Transfer Stock</h2>
              <p className="text-xs text-ink-muted">Move inventory between warehouses</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 font-semibold text-rose-700">
              <RiAlertLine className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Source Warehouse *</label>
              <select
                value={sourceWarehouseId}
                onChange={(e) => setSourceWarehouseId(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Destination Warehouse *</label>
              <select
                value={destinationWarehouseId}
                onChange={(e) => setDestinationWarehouseId(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              >
                {warehouses
                  .filter((w) => w.id !== sourceWarehouseId)
                  .map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.code})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Product / Variant *</label>
            <select
              value={variantId}
              onChange={(e) => setVariantId(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.productName} — {v.title} ({v.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3">
            <div>
              <div className="text-[11px] text-ink-muted">Source Available</div>
              <div className="text-base font-extrabold text-ink">{sourceAvailable}</div>
            </div>
            <RiArrowRightLine className="h-5 w-5 text-brand" />
            <div className="text-right">
              <div className="text-[11px] text-ink-muted">Destination On Hand</div>
              <div className="text-base font-extrabold text-brand-dark">{destOnHand}</div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Transfer Quantity *</label>
            <input
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Reference</label>
            <input
              placeholder="Optional transfer order / challan number"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
            <input
              type="checkbox"
              checked={submitImmediately}
              onChange={(e) => setSubmitImmediately(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            <span className="font-semibold text-ink">
              Dispatch immediately (sets status to In Transit; destination stock updates upon
              Receive)
            </span>
          </label>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-line py-2.5 font-bold text-ink-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand py-2.5 font-bold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {submitting && <RiLoader4Line className="h-4 w-4 animate-spin" />}
              <span>{submitImmediately ? 'Dispatch Transfer' : 'Save Draft'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
