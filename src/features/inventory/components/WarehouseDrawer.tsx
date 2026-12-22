import React, { useEffect, useState } from 'react';
import { RiCloseLine, RiLoader4Line, RiStore2Line } from '@remixicon/react';
import type { WarehouseRow } from '../types';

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
        editing?.id,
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
            <h2 className="text-base font-bold text-ink">
              {editing ? 'Edit Warehouse' : 'Add Warehouse'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-3.5 overflow-y-auto p-5 text-xs">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-semibold text-rose-700">
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">Code *</label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="WH-MUM-01"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              >
                <option value="WAREHOUSE">WAREHOUSE</option>
                <option value="STORE">STORE</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Warehouse Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mumbai Central Warehouse"
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">Manager Name</label>
              <input
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">State</label>
              <input
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Address</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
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
              <span>{editing ? 'Update Warehouse' : 'Create Warehouse'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
