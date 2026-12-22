import React from 'react';
import { RiCloseLine } from '@remixicon/react';

interface ShippingZoneDrawerProps {
  setDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleSaveZone: (e: React.FormEvent<Element>) => Promise<void>;
  editingZone: any;
  zoneForm: {
    zoneName: string;
    description: string;
    country: string;
    state: string;
    city: string;
    district: string;
    pincodesText: string;
    shippingCharge: string;
    freeShippingThreshold: string;
    minOrderAmount: string;
    maxOrderWeight: string;
    estimatedDays: string;
    priority: string;
    isActive: boolean;
  };
  setZoneForm: React.Dispatch<
    React.SetStateAction<{
      zoneName: string;
      description: string;
      country: string;
      state: string;
      city: string;
      district: string;
      pincodesText: string;
      shippingCharge: string;
      freeShippingThreshold: string;
      minOrderAmount: string;
      maxOrderWeight: string;
      estimatedDays: string;
      priority: string;
      isActive: boolean;
    }>
  >;
  savingZone: boolean;
}

export const ShippingZoneDrawer: React.FC<ShippingZoneDrawerProps> = ({
  setDrawerOpen,
  handleSaveZone,
  editingZone,
  zoneForm,
  setZoneForm,
  savingZone,
}) => (
  <div
    className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
    onClick={() => setDrawerOpen(false)}
  >
    <form
      onSubmit={handleSaveZone}
      onClick={(e) => e.stopPropagation()}
      className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-brand text-xl font-bold text-ink">
          {editingZone ? 'Edit Shipping Zone' : 'Create Shipping Zone'}
        </h2>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]"
        >
          <RiCloseLine className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
        <div>
          <label className="mb-1 block font-semibold">Zone Name *</label>
          <input
            type="text"
            value={zoneForm.zoneName}
            onChange={(e) => setZoneForm((p) => ({ ...p, zoneName: e.target.value }))}
            placeholder="e.g. Mumbai Metro"
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold">Country</label>
            <input
              type="text"
              value={zoneForm.country}
              onChange={(e) => setZoneForm((p) => ({ ...p, country: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">State</label>
            <input
              type="text"
              value={zoneForm.state}
              onChange={(e) => setZoneForm((p) => ({ ...p, state: e.target.value }))}
              placeholder="Maharashtra"
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">City</label>
            <input
              type="text"
              value={zoneForm.city}
              onChange={(e) => setZoneForm((p) => ({ ...p, city: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">District</label>
            <input
              type="text"
              value={zoneForm.district}
              onChange={(e) => setZoneForm((p) => ({ ...p, district: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold">Pincodes (comma or space separated)</label>
          <textarea
            rows={3}
            value={zoneForm.pincodesText}
            onChange={(e) => setZoneForm((p) => ({ ...p, pincodesText: e.target.value }))}
            placeholder="400001, 400002, 400003"
            className="w-full rounded-xl border border-line px-3 py-2 font-mono text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold">Shipping Charge (₹) *</label>
            <input
              type="number"
              value={zoneForm.shippingCharge}
              onChange={(e) => setZoneForm((p) => ({ ...p, shippingCharge: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Free Shipping Above (₹)</label>
            <input
              type="number"
              value={zoneForm.freeShippingThreshold}
              onChange={(e) =>
                setZoneForm((p) => ({ ...p, freeShippingThreshold: e.target.value }))
              }
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Estimated Days</label>
            <input
              type="number"
              value={zoneForm.estimatedDays}
              onChange={(e) => setZoneForm((p) => ({ ...p, estimatedDays: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Priority (0–100)</label>
            <input
              type="number"
              value={zoneForm.priority}
              onChange={(e) => setZoneForm((p) => ({ ...p, priority: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 pt-2 font-semibold">
          <input
            type="checkbox"
            checked={zoneForm.isActive}
            onChange={(e) => setZoneForm((p) => ({ ...p, isActive: e.target.checked }))}
            className="h-4 w-4 accent-brand"
          />
          <span>Zone Active</span>
        </label>
      </div>

      <div className="flex justify-end gap-2 border-t border-line bg-surface px-5 py-4">
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={savingZone}
          className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          {savingZone ? 'Saving...' : editingZone ? 'Save Zone' : 'Create Zone'}
        </button>
      </div>
    </form>
  </div>
);
