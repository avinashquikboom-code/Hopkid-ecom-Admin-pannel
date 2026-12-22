import React from 'react';
import { RiStore2Line, RiUploadCloud2Line, RiDeleteBin6Line } from '@remixicon/react';

interface StoreIdentityCardProps {
  form: Record<string, any>;
  uploading: 'logo' | 'favicon' | null;
  canManage: boolean;
  handleUploadImage: (file: File | undefined, type: 'logo' | 'favicon') => Promise<void>;
  handleRemoveImage: (type: 'logo' | 'favicon') => Promise<void>;
  updateField: (key: string, value: any) => void;
}

export const StoreIdentityCard: React.FC<StoreIdentityCardProps> = ({
  form,
  uploading,
  canManage,
  handleUploadImage,
  handleRemoveImage,
  updateField,
}) => (
  <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
    <h2 className="mb-4 flex items-center gap-2 font-brand text-lg font-bold text-ink">
      <RiStore2Line className="h-5 w-5 text-brand" />
      Store Information &amp; Branding
    </h2>

    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Logo Upload */}
      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="text-xs font-bold text-ink">Store Logo</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="flex h-16 w-28 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-2">
            {form.logoUrl ? (
              <img
                src={form.logoUrl}
                alt="Store Logo"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-[11px] text-[#94A3B8]">No Logo</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark">
              <RiUploadCloud2Line className="h-3.5 w-3.5" />
              {uploading === 'logo' ? 'Uploading...' : form.logoUrl ? 'Replace' : 'Upload'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={!canManage || uploading !== null}
                onChange={(e) => void handleUploadImage(e.target.files?.[0], 'logo')}
              />
            </label>
            {form.logoUrl && (
              <button
                type="button"
                onClick={() => void handleRemoveImage('logo')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <RiDeleteBin6Line className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Favicon Upload */}
      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="text-xs font-bold text-ink">Store Favicon</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-2">
            {form.faviconUrl ? (
              <img
                src={form.faviconUrl}
                alt="Favicon"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-[11px] text-[#94A3B8]">None</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#F1F5F9]">
              <RiUploadCloud2Line className="h-3.5 w-3.5" />
              {uploading === 'favicon' ? 'Uploading...' : form.faviconUrl ? 'Replace' : 'Upload'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/x-icon"
                className="hidden"
                disabled={!canManage || uploading !== null}
                onChange={(e) => void handleUploadImage(e.target.files?.[0], 'favicon')}
              />
            </label>
            {form.faviconUrl && (
              <button
                type="button"
                onClick={() => void handleRemoveImage('favicon')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <RiDeleteBin6Line className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Store Name *</label>
        <input
          type="text"
          value={form.storeName || ''}
          onChange={(e) => updateField('storeName', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Legal Business Name</label>
        <input
          type="text"
          value={form.legalBusinessName || ''}
          onChange={(e) => updateField('legalBusinessName', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Website URL</label>
        <input
          type="url"
          value={form.websiteUrl || ''}
          onChange={(e) => updateField('websiteUrl', e.target.value)}
          placeholder="https://hopkid.in"
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Business Email *</label>
        <input
          type="email"
          value={form.businessEmail || ''}
          onChange={(e) => updateField('businessEmail', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Business Phone *</label>
        <input
          type="text"
          value={form.businessPhone || ''}
          onChange={(e) => updateField('businessPhone', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Alternate Phone</label>
        <input
          type="text"
          value={form.alternatePhone || ''}
          onChange={(e) => updateField('alternatePhone', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        <label className="mb-1 block text-xs font-semibold text-ink">Store Description</label>
        <textarea
          rows={2}
          value={form.description || ''}
          onChange={(e) => updateField('description', e.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
    </div>
  </div>
);
