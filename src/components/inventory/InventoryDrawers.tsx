import React, { useEffect, useMemo, useState } from 'react';
import {
  RiCloseLine,
  RiAlertLine,
  RiArrowRightLine,
  RiCheckLine,
  RiLoader4Line,
  RiStore2Line,
  RiExchangeLine,
  RiInboxArchiveLine,
  RiEqualizerLine,
} from '@remixicon/react';

export interface InventoryRow {
  id: string;
  warehouseId: string;
  variantId: string;
  quantityOnHand: number;
  quantityReserved: number;
  availableQuantity: number;
  incomingQuantity?: number;
  lowStockThreshold: number;
  reorderQuantity?: number;
  stockStatus: string;
  primaryBarcode?: string | null;
  warehouse?: { id: string; code: string; name: string; type?: string };
  variant?: {
    id: string;
    sku: string;
    title: string;
    size?: string | null;
    color?: string | null;
    barcodes?: Array<{ code: string; isPrimary?: boolean }>;
    product?: {
      id: string;
      name: string;
      images?: string[];
      category?: { id: string; name: string } | null;
      brand?: { id: string; name: string } | null;
    };
  };
}

export interface WarehouseRow {
  id: string;
  code: string;
  name: string;
  type: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  phone?: string | null;
  managerName?: string | null;
  isActive: boolean;
  totalInventoryItems?: number;
  totalOnHandQuantity?: number;
  totalReservedQuantity?: number;
  availableQuantity?: number;
  lowStockCount?: number;
}

export interface VariantOption {
  id: string;
  sku: string;
  title: string;
  productName: string;
}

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
    if (initialRow && initialRow.warehouseId === warehouseId && initialRow.variantId === variantId) {
      return initialRow.quantityOnHand;
    }
    const found = inventoryRows.find((r) => r.warehouseId === warehouseId && r.variantId === variantId);
    return found ? found.quantityOnHand : 0;
  }, [initialRow, inventoryRows, warehouseId, variantId]);

  const qtyNum = Math.max(0, Number(quantity) || 0);
  const resultingQty = useMemo(() => {
    if (adjustmentType === 'PHYSICAL_CORRECTION') return qtyNum;
    if (adjustmentType === 'STOCK_INCREASE' || adjustmentType === 'FOUND_STOCK') return currentOnHand + qtyNum;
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
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]">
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
                {resultingQty - currentOnHand >= 0 ? `+${resultingQty - currentOnHand}` : resultingQty - currentOnHand}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-ink-muted">Resulting</div>
              <div className={`mt-0.5 text-base font-extrabold ${resultingQty < 0 ? 'text-rose-600' : 'text-brand-dark'}`}>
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
    const found = inventoryRows.find((r) => r.warehouseId === sourceWarehouseId && r.variantId === variantId);
    return found ? found.availableQuantity : 0;
  }, [inventoryRows, sourceWarehouseId, variantId]);

  const destOnHand = useMemo(() => {
    const found = inventoryRows.find((r) => r.warehouseId === destinationWarehouseId && r.variantId === variantId);
    return found ? found.quantityOnHand : 0;
  }, [inventoryRows, destinationWarehouseId, variantId]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceWarehouseId || !destinationWarehouseId || sourceWarehouseId === destinationWarehouseId) {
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
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]">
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
              Dispatch immediately (sets status to In Transit; destination stock updates upon Receive)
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
    items: Array<{ variantId: string; receivedQuantity: number; damagedQuantity: number; acceptedQuantity: number }>;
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
        items: [{ variantId, receivedQuantity: rec, damagedQuantity: dmg, acceptedQuantity: accepted }],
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
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]">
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
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-line py-2.5 font-bold text-ink-muted">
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

export const StockDetailsDrawer: React.FC<{
  row: InventoryRow | null;
  onClose: () => void;
  onSaveThreshold: (id: string, lowStockThreshold: number, reorderQuantity: number) => Promise<void>;
}> = ({ row, onClose, onSaveThreshold }) => {
  const [threshold, setThreshold] = useState('5');
  const [reorderQty, setReorderQty] = useState('10');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (!row) return;
    setThreshold(String(row.lowStockThreshold ?? 5));
    setReorderQty(String(row.reorderQuantity ?? 10));
    setSavedMsg(false);
  }, [row]);

  if (!row) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveThreshold(row.id, Math.max(0, Number(threshold) || 0), Math.max(0, Number(reorderQty) || 0));
      setSavedMsg(true);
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
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]">
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="text-sm font-bold text-ink">{row.variant?.product?.name}</div>
            <div className="mt-0.5 text-ink-muted">
              Variant: {row.variant?.title} · Warehouse: {row.warehouse?.name}
            </div>
            {row.primaryBarcode && <div className="mt-1 font-mono text-[11px] text-brand">Barcode: {row.primaryBarcode}</div>}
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
              <div className="text-lg font-extrabold text-indigo-600">{row.incomingQuantity || 0}</div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-3 rounded-2xl border border-line p-4">
            <div className="font-bold text-ink">Low-Stock & Reorder Configuration</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-semibold text-ink-muted">Low-Stock Threshold</label>
                <input
                  type="number"
                  min={0}
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-ink-muted">Suggested Reorder Qty</label>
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
              {saving ? <RiLoader4Line className="h-4 w-4 animate-spin" /> : savedMsg ? <RiCheckLine className="h-4 w-4" /> : null}
              <span>{savedMsg ? 'Threshold Saved' : 'Update Threshold'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const WarehouseDrawer: React.FC<{
  open: boolean;
  editing: WarehouseRow | null;
  onClose: () => void;
  onSubmit: (payload: Record<string, any>, id?: string) => Promise<void>;
}> = ({ open, editing, onClose, onSubmit }) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('WAREHOUSE');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [managerName, setManagerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCode(editing?.code || '');
    setName(editing?.name || '');
    setType(editing?.type || 'WAREHOUSE');
    setCity(editing?.city || '');
    setStateName(editing?.state || '');
    setAddress(editing?.address || '');
    setPhone(editing?.phone || '');
    setManagerName(editing?.managerName || '');
    setError(null);
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(
        {
          code: code.trim().toUpperCase(),
          name: name.trim(),
          type,
          city: city.trim() || null,
          state: stateName.trim() || null,
          address: address.trim() || null,
          phone: phone.trim() || null,
          managerName: managerName.trim() || null,
        },
        editing?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save warehouse');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-md">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint text-brand">
              <RiStore2Line className="h-5 w-5" />
            </span>
            <h2 className="text-base font-bold text-ink">{editing ? 'Edit Warehouse' : 'Add Warehouse'}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]">
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-3.5 overflow-y-auto p-5 text-xs">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-semibold text-rose-700">{error}</div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">Code *</label>
              <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="WH-MUM-01" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium">
                <option value="WAREHOUSE">WAREHOUSE</option>
                <option value="STORE">STORE</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Warehouse Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Mumbai Central Warehouse" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">Manager Name</label>
              <input value={managerName} onChange={(e) => setManagerName(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
            </div>
            <div>
              <label className="mb-1 block font-semibold">State</label>
              <input value={stateName} onChange={(e) => setStateName(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Address</label>
            <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
          </div>
          <div className="flex gap-2.5 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-line py-2.5 font-bold text-ink-muted">Cancel</button>
            <button type="submit" disabled={submitting} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand py-2.5 font-bold text-white hover:bg-brand-dark disabled:opacity-60">
              {submitting && <RiLoader4Line className="h-4 w-4 animate-spin" />}
              <span>{editing ? 'Update Warehouse' : 'Create Warehouse'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
