import React from 'react';
import { RiMapPinLine } from '@remixicon/react';

interface StoreContactCardProps {
  form: Record<string, any>;
  updateField: (key: string, value: any) => void;
}

export const StoreContactCard: React.FC<StoreContactCardProps> = ({ form, updateField }) => (
  <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
    <h2 className="mb-4 flex items-center gap-2 font-brand text-lg font-bold text-ink">
      <RiMapPinLine className="h-5 w-5 text-brand" />
      Store Address
    </h2>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Address Line 1</label>
        <input
          type="text"
          value={form.addressLine1 || ''}
          onChange={(e) => updateField('addressLine1', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Address Line 2</label>
        <input
          type="text"
          value={form.addressLine2 || ''}
          onChange={(e) => updateField('addressLine2', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Country</label>
        <input
          type="text"
          value={form.country || 'India'}
          onChange={(e) => updateField('country', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">State</label>
        <input
          type="text"
          value={form.state || ''}
          onChange={(e) => updateField('state', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">City</label>
        <input
          type="text"
          value={form.city || ''}
          onChange={(e) => updateField('city', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">District</label>
        <input
          type="text"
          value={form.district || ''}
          onChange={(e) => updateField('district', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Pincode</label>
        <input
          type="text"
          value={form.pincode || ''}
          onChange={(e) => updateField('pincode', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">GSTIN</label>
        <input
          type="text"
          value={form.gstin || ''}
          onChange={(e) => updateField('gstin', e.target.value.toUpperCase())}
          placeholder="27AABCH1234F1Z5"
          className="w-full rounded-xl border border-line px-3 py-2 font-mono text-sm"
        />
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        <label className="mb-1 block text-xs font-semibold text-ink">
          Registered Business Address
        </label>
        <textarea
          rows={2}
          value={form.registeredAddress || ''}
          onChange={(e) => updateField('registeredAddress', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
    </div>
  </div>
);
