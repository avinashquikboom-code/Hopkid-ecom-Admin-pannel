import React, { useEffect, useMemo, useState } from 'react';
import { RiCloseLine, RiAlertLine, RiLoader4Line, RiEqualizerLine } from '@remixicon/react';
import type { InventoryRow, WarehouseRow, VariantOption } from '../types';

const ADJUSTMENT_TYPES = [
  { value: 'STOCK_INCREASE', label: 'Stock Increase (+)' },
  { value: 'STOCK_DECREASE', label: 'Stock Decrease (-)' },
  { value: 'PHYSICAL_CORRECTION', label: 'Physical Stock Correction (=)' },
  { value: 'DAMAGED_STOCK', label: 'Damaged Stock (-)' },
  { value: 'LOST_STOCK', label: 'Lost Stock (-)' },
  { value: 'EXPIRED_STOCK', label: 'Expired Stock (-)' },
  { value: 'FOUND_STOCK', label: 'Found Stock (+)' },
];

export const StockAdjustmentDrawer: React.FC<{
  open: boolean;
  initialRow: InventoryRow | null;
  warehouses: WarehouseRow[];
  variants: VariantOption[];
  inventoryRows: InventoryRow[];
  onClose: () => void;
  onSubmit: (payload: {
    warehouseId: string;
    variantId: string;
    adjustmentType: string;
    quantity: number;
    reason: string;
    referenceNumber?: string;
    notes?: string;
  }) => Promise<void>;
}> = ({ open, initialRow, warehouses, variants, inventoryRows, onClose, onSubmit }) => {
  const [warehouseId, setWarehouseId] = useState('');
  const [variantId, setVariantId] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('STOCK_INCREASE');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setWarehouseId(initialRow?.warehouseId || warehouses[0]?.id || '');
    setVariantId(initialRow?.variantId || variants[0]?.id || '');
    setAdjustmentType('STOCK_INCREASE');
    setQuantity('1');
    setReason('');
    setReferenceNumber('');
    setNotes('');
    setError(null);
  }, [open, initialRow, warehouses, variants]);

  const currentOnHand = useMemo(() => {
    if (
      initialRow &&
      initialRow.warehouseId === warehouseId &&
      initialRow.variantId === variantId
    ) {
      return initialRow.quantityOnHand;
    }
    const found = inventoryRows.find(
      (r) => r.warehouseId === warehouseId && r.variantId === variantId,
    );
    return found ? found.quantityOnHand : 0;
  }, [initialRow, inventoryRows, warehouseId, variantId]);

  const qtyNum = Math.max(0, Number(quantity) || 0);
  const resultingQty = useMemo(() => {
    if (adjustmentType === 'PHYSICAL_CORRECTION') return qtyNum;
    if (adjustmentType === 'STOCK_INCREASE' || adjustmentType === 'FOUND_STOCK')
      return currentOnHand + qtyNum;
    return currentOnHand - qtyNum;
  }, [adjustmentType, currentOnHand, qtyNum]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!warehouseId || !variantId) {
      setError('Select both warehouse and product variant.');
      return;
    }
    if (!reason.trim()) {
      setError('Adjustment reason is required.');
      return;
    }
    if (resultingQty < 0) {
      setError('Resulting stock cannot be negative.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        warehouseId,
        variantId,
        adjustmentType,
        quantity: qtyNum,
        reason: reason.trim(),
        referenceNumber: referenceNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock adjustment failed');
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
              <RiEqualizerLine className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Stock Adjustment</h2>
              <p className="text-xs text-ink-muted">Record an audited stock level change</p>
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

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Warehouse *</label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              disabled={Boolean(initialRow)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium text-ink disabled:opacity-70"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Product / Variant *</label>
            <select
              value={variantId}
              onChange={(e) => setVariantId(e.target.value)}
              disabled={Boolean(initialRow)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium text-ink disabled:opacity-70"
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.productName} — {v.title} ({v.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Adjustment Type *</label>
              <select
                value={adjustmentType}
                onChange={(e) => setAdjustmentType(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium text-ink"
              >
                {ADJUSTMENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-ink">
                {adjustmentType === 'PHYSICAL_CORRECTION' ? 'New Physical Count *' : 'Quantity *'}
              </label>
              <input
                type="number"
                min={adjustmentType === 'PHYSICAL_CORRECTION' ? 0 : 1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold text-ink"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-line bg-surface p-3 text-center">
            <div>
              <div className="text-[11px] font-medium text-ink-muted">Current On Hand</div>
              <div className="mt-0.5 text-base font-extrabold text-ink">{currentOnHand}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-ink-muted">Change</div>
              <div className="mt-0.5 text-base font-extrabold text-brand">
                {resultingQty - currentOnHand >= 0
                  ? `+${resultingQty - currentOnHand}`
                  : resultingQty - currentOnHand}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-ink-muted">Resulting</div>
              <div
                className={`mt-0.5 text-base font-extrabold ${resultingQty < 0 ? 'text-rose-600' : 'text-brand-dark'}`}
              >
                {resultingQty}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Reason *</label>
            <input
              required
              placeholder="e.g. Cycle count reconciliation, damaged packaging"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium text-ink"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Reference Number</label>
            <input
              placeholder="Optional reference / audit ticket"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium text-ink"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Notes</label>
            <textarea
              rows={3}
              placeholder="Additional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium text-ink"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-line py-2.5 font-bold text-ink-muted hover:bg-[#F5F5F5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand py-2.5 font-bold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {submitting && <RiLoader4Line className="h-4 w-4 animate-spin" />}
              <span>Confirm Adjustment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
