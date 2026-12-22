import React from 'react';
import { RiCloseLine, RiUploadCloud2Line } from '@remixicon/react';
import { brandsApi } from '../api/brands.api';

interface BrandDrawerProps {
  setBrandDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleSaveBrand: (e: React.FormEvent<Element>) => Promise<void>;
  editingBrand: any;
  brandForm: any;
  setBrandForm: React.Dispatch<any>;
  loadBrands: () => Promise<void>;
  saving: boolean;
}

export const BrandDrawer: React.FC<BrandDrawerProps> = ({
  setBrandDrawerOpen,
  handleSaveBrand,
  editingBrand,
  brandForm,
  setBrandForm,
  loadBrands,
  saving,
}) => (
  <div
    className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
    onClick={() => setBrandDrawerOpen(false)}
  >
    <form
      onSubmit={handleSaveBrand}
      onClick={(e) => e.stopPropagation()}
      className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-brand text-xl font-bold text-ink">
          {editingBrand ? 'Edit Brand' : 'Add Brand'}
        </h2>
        <button
          type="button"
          onClick={() => setBrandDrawerOpen(false)}
          className="cursor-pointer p-1.5"
        >
          <RiCloseLine className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
        <div>
          <label className="mb-1 block font-semibold">Brand Name *</label>
          <input
            type="text"
            value={brandForm.name}
            onChange={(e) => setBrandForm((p: any) => ({ ...p, name: e.target.value }))}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Slug (auto if blank)</label>
          <input
            type="text"
            value={brandForm.slug}
            onChange={(e) => setBrandForm((p: any) => ({ ...p, slug: e.target.value }))}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold">Website URL</label>
            <input
              type="url"
              value={brandForm.websiteUrl}
              onChange={(e) => setBrandForm((p: any) => ({ ...p, websiteUrl: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Display Order</label>
            <input
              type="number"
              value={brandForm.displayOrder}
              onChange={(e) => setBrandForm((p: any) => ({ ...p, displayOrder: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block font-semibold">Description</label>
          <textarea
            rows={3}
            value={brandForm.description}
            onChange={(e) => setBrandForm((p: any) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>

        {editingBrand && (
          <div className="rounded-xl border border-line bg-surface p-3">
            <label className="mb-2 block font-semibold">Brand Logo</label>
            <div className="flex items-center gap-3">
              {brandForm.logoUrl && (
                <img
                  src={brandForm.logoUrl}
                  alt=""
                  className="h-14 w-14 rounded-lg object-contain"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-3 py-1.5 font-semibold text-white">
                <RiUploadCloud2Line className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const res = await brandsApi.uploadLogo(editingBrand.id, file);
                    setBrandForm((p: any) => ({ ...p, logoUrl: res.data.logoUrl }));
                    await loadBrands();
                  }}
                />
              </label>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 pt-2">
          {[
            { key: 'isActive', label: 'Active' },
            { key: 'showOnWebsite', label: 'Website' },
            { key: 'showOnCustomerApp', label: 'App' },
          ].map((t) => (
            <label key={t.key} className="flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={Boolean(brandForm[t.key])}
                onChange={(e) => setBrandForm((p: any) => ({ ...p, [t.key]: e.target.checked }))}
                className="h-4 w-4 accent-brand"
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-line bg-surface px-5 py-4">
        <button
          type="button"
          onClick={() => setBrandDrawerOpen(false)}
          className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white"
        >
          {saving ? 'Saving...' : 'Save Brand'}
        </button>
      </div>
    </form>
  </div>
);
