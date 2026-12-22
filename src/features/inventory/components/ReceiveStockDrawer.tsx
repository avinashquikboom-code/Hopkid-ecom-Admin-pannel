import React, { useEffect, useState } from 'react';
import { RiCloseLine, RiAlertLine, RiLoader4Line, RiInboxArchiveLine } from '@remixicon/react';
import type { WarehouseRow, VariantOption } from '../types';

export const ReceiveStockDrawer: React.FC<{
  open: boolean;
  warehouses: WarehouseRow[];
  variants: VariantOption[];
  onClose: () => void;
  onSubmit: (payload: {
    warehouseId: string;
    purchaseReference?: string;
    supplierReference?: string;
    notes?: string;
    items: Array<{
      variantId: string;
      receivedQuantity: number;
      damagedQuantity: number;
      acceptedQuantity: number;
    }>;
  }) => Promise<void>;
}> = ({ open, warehouses, variants, onClose, onSubmit }) => {
  const [warehouseId, setWarehouseId] = useState('');
  const [variantId, setVariantId] = useState('');
  const [receivedQuantity, setReceivedQuantity] = useState('10');
  const [damagedQuantity, setDamagedQuantity] = useState('0');
  const [purchaseReference, setPurchaseReference] = useState('');
  const [supplierReference, setSupplierReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setWarehouseId(warehouses[0]?.id || '');
    setVariantId(variants[0]?.id || '');
    setReceivedQuantity('10');
    setDamagedQuantity('0');
    setPurchaseReference('');
    setSupplierReference('');
    setNotes('');
    setError(null);
  }, [open, warehouses, variants]);

  if (!open) return null;

  const rec = Math.max(0, Number(receivedQuantity) || 0);
  const dmg = Math.max(0, Number(damagedQuantity) || 0);
  const accepted = Math.max(rec - dmg, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rec <= 0) {
      setError('Received quantity must be at least 1.');
      return;
    }
    if (dmg > rec) {
      setError('Damaged quantity cannot exceed received quantity.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        warehouseId,
        purchaseReference: purchaseReference.trim() || undefined,
        supplierReference: supplierReference.trim() || undefined,
        notes: notes.trim() || undefined,
        items: [
          { variantId, receivedQuantity: rec, damagedQuantity: dmg, acceptedQuantity: accepted },
        ],
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock receipt failed');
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
              <RiInboxArchiveLine className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Receive Stock</h2>
              <p className="text-xs text-ink-muted">Only accepted units increase physical stock</p>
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
            <label className="mb-1.5 block font-semibold text-ink">Receiving Warehouse *</label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Purchase Reference</label>
              <input
                placeholder="PO-2026-001"
                value={purchaseReference}
                onChange={(e) => setPurchaseReference(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Supplier Reference</label>
              <input
                placeholder="SUP-INV-998"
                value={supplierReference}
                onChange={(e) => setSupplierReference(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Received *</label>
              <input
                type="number"
                min={1}
                required
                value={receivedQuantity}
                onChange={(e) => setReceivedQuantity(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Damaged</label>
              <input
                type="number"
                min={0}
                value={damagedQuantity}
                onChange={(e) => setDamagedQuantity(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-ink">Accepted</label>
              <div className="rounded-xl border border-line bg-mint px-3 py-2.5 font-extrabold text-brand-dark">
                {accepted}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink">Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
            />
          </div>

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
              <span>Confirm Receipt</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
