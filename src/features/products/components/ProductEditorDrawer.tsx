import React from 'react';
import { RiCloseLine } from '@remixicon/react';
import { ProductImageGallery, type GalleryImageItem } from './ProductImageGallery';

interface ProductEditorDrawerProps {
  editingId: string | null;
  onClose: () => void;
  form: any;
  setForm: React.Dispatch<any>;
  categories: any[];
  brands: any[];
  galleryItems: GalleryImageItem[];
  handleGalleryAddFiles: (files: File[]) => Promise<void>;
  handleGalleryRemove: (item: GalleryImageItem) => Promise<void>;
  handleGallerySetPrimary: (item: GalleryImageItem) => Promise<void>;
  handleGalleryMove: (index: number, direction: 1 | -1) => Promise<void>;
  handleGalleryReplace: (item: GalleryImageItem, file: File) => Promise<void>;
  handleGalleryRetry: (item: GalleryImageItem) => Promise<void>;
  saving: boolean;
  sizes: any[];
  colors: any[];
  handleSaveProduct: (targetStatus?: string | undefined) => Promise<void>;
}

export const ProductEditorDrawer: React.FC<ProductEditorDrawerProps> = ({
  editingId,
  onClose,
  form,
  setForm,
  categories,
  brands,
  galleryItems,
  handleGalleryAddFiles,
  handleGalleryRemove,
  handleGallerySetPrimary,
  handleGalleryMove,
  handleGalleryReplace,
  handleGalleryRetry,
  saving,
  sizes,
  colors,
  handleSaveProduct,
}) => (
  <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
    <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-2xl">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-brand text-xl font-bold text-ink">
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]"
        >
          <RiCloseLine className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
        {/* Basic Info */}
        <div className="space-y-3 rounded-xl border border-line p-4">
          <h3 className="font-bold text-ink uppercase">Basic Information</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p: any) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Slug (auto if blank)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((p: any) => ({ ...p, slug: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Category</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((p: any) => ({ ...p, categoryId: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold">Brand</label>
              <select
                value={form.brandId}
                onChange={(e) => setForm((p: any) => ({ ...p, brandId: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              >
                <option value="">Select Brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p: any) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Product Images & Media (immediately after Basic Info, before Pricing & Tax) */}
        <ProductImageGallery
          items={galleryItems}
          onAddFiles={handleGalleryAddFiles}
          onRemove={handleGalleryRemove}
          onSetPrimary={handleGallerySetPrimary}
          onMove={handleGalleryMove}
          onReplace={handleGalleryReplace}
          onRetry={handleGalleryRetry}
          disabled={saving}
        />

        {/* Pricing & Tax */}
        <div className="space-y-3 rounded-xl border border-line p-4">
          <h3 className="font-bold text-ink uppercase">Pricing &amp; Tax</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block font-semibold">Selling Price (₹) *</label>
              <input
                type="number"
                value={form.basePrice}
                onChange={(e) => setForm((p: any) => ({ ...p, basePrice: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">MRP (₹) *</label>
              <input
                type="number"
                value={form.mrp}
                onChange={(e) => setForm((p: any) => ({ ...p, mrp: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Cost Price (₹)</label>
              <input
                type="number"
                value={form.costPrice}
                onChange={(e) => setForm((p: any) => ({ ...p, costPrice: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">GST Rate (%)</label>
              <input
                type="number"
                value={form.taxRate}
                onChange={(e) => setForm((p: any) => ({ ...p, taxRate: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Pricing & Tax end */}

        {/* Variants */}
        {!editingId && (
          <div className="space-y-3 rounded-xl border border-line p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-ink uppercase">Initial Variants &amp; Stock</h3>
              <button
                type="button"
                onClick={() =>
                  setForm((p: any) => ({
                    ...p,
                    variants: [
                      ...p.variants,
                      {
                        sku: `HK-${Date.now().toString().slice(-6)}-${p.variants.length + 1}`,
                        size: sizes[0]?.value || 'M',
                        color: colors[0]?.value || 'Blue',
                        sellingPrice: p.basePrice,
                        mrp: p.mrp,
                        stock: '10',
                        barcode: '',
                      },
                    ],
                  }))
                }
                className="cursor-pointer rounded-lg border border-line px-2.5 py-1 font-semibold text-brand"
              >
                + Add Variant
              </button>
            </div>
            {form.variants.map((v: any, idx: number) => (
              <div
                key={idx}
                className="grid grid-cols-2 gap-2 rounded-lg bg-surface p-3 sm:grid-cols-6"
              >
                <input
                  type="text"
                  value={v.sku}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx].sku = e.target.value;
                    setForm((p: any) => ({ ...p, variants: next }));
                  }}
                  placeholder="SKU"
                  className="rounded-lg border border-line bg-white px-2 py-1.5 font-mono"
                />
                <input
                  type="text"
                  value={v.size}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx].size = e.target.value;
                    setForm((p: any) => ({ ...p, variants: next }));
                  }}
                  placeholder="Size"
                  className="rounded-lg border border-line bg-white px-2 py-1.5"
                />
                <input
                  type="text"
                  value={v.color}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx].color = e.target.value;
                    setForm((p: any) => ({ ...p, variants: next }));
                  }}
                  placeholder="Color"
                  className="rounded-lg border border-line bg-white px-2 py-1.5"
                />
                <input
                  type="number"
                  value={v.sellingPrice}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx].sellingPrice = e.target.value;
                    setForm((p: any) => ({ ...p, variants: next }));
                  }}
                  placeholder="Price"
                  className="rounded-lg border border-line bg-white px-2 py-1.5"
                />
                <input
                  type="number"
                  value={v.stock}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx].stock = e.target.value;
                    setForm((p: any) => ({ ...p, variants: next }));
                  }}
                  placeholder="Stock"
                  className="rounded-lg border border-line bg-white px-2 py-1.5"
                />
                <input
                  type="text"
                  value={v.barcode}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx].barcode = e.target.value;
                    setForm((p: any) => ({ ...p, variants: next }));
                  }}
                  placeholder="Barcode"
                  className="rounded-lg border border-line bg-white px-2 py-1.5 font-mono"
                />
              </div>
            ))}
          </div>
        )}

        {/* Storefront Visibility & SEO */}
        <div className="space-y-3 rounded-xl border border-line p-4">
          <h3 className="font-bold text-ink uppercase">Storefront Visibility &amp; SEO</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              { key: 'websiteVisible', label: 'Website Visible' },
              { key: 'appVisible', label: 'Flutter App Visible' },
              { key: 'isFeatured', label: 'Featured' },
              { key: 'isNewArrival', label: 'New Arrival' },
              { key: 'isBestSeller', label: 'Best Seller' },
            ].map((t) => (
              <label key={t.key} className="flex cursor-pointer items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(form[t.key])}
                  onChange={(e) => setForm((p: any) => ({ ...p, [t.key]: e.target.checked }))}
                  className="h-4 w-4 accent-brand"
                />
                <span>{t.label}</span>
              </label>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm((p: any) => ({ ...p, seoTitle: e.target.value }))}
              placeholder="SEO Title"
              className="rounded-xl border border-line px-3 py-2"
            />
            <input
              type="text"
              value={form.tagsText}
              onChange={(e) => setForm((p: any) => ({ ...p, tagsText: e.target.value }))}
              placeholder="Tags (comma separated)"
              className="rounded-xl border border-line px-3 py-2"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface px-5 py-4">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSaveProduct('DRAFT')}
          className="cursor-pointer rounded-xl border border-brand bg-white px-4 py-2 text-xs font-semibold text-brand"
        >
          Save as Draft
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSaveProduct('ACTIVE')}
          className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Publish Product'}
        </button>
      </div>
    </div>
  </div>
);
