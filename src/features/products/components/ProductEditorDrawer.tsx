import React from 'react';
import { RiAddLine, RiCloseLine, RiDeleteBinLine, RiFileCopyLine, RiRefreshLine } from '@remixicon/react';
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
  onRefreshAttributes?: () => void;
  handleSaveProduct: (targetStatus?: string | undefined) => Promise<void>;
}

const copyValue = async (value: string) => {
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    // ignore clipboard error in restricted contexts
  }
};

const AutoCodeField: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <div>
    <div className="mb-1 flex items-center justify-between gap-1">
      <label className="font-semibold text-ink">{label}</label>
      <span className="rounded bg-[#EBF7F4] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#057A70]">
        Auto-generated
      </span>
    </div>
    <div className="relative">
      <input
        type="text"
        readOnly
        disabled
        value={value || 'Auto-generated on save'}
        className="w-full cursor-not-allowed rounded-xl border border-[#3C9F89]/30 bg-[#EBF7F4]/60 py-2 pl-3 pr-8 font-mono text-xs font-bold text-[#057A70]"
      />
      {value && (
        <button
          type="button"
          onClick={() => void copyValue(value)}
          title={`Copy ${label}`}
          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-[#057A70] hover:bg-white"
        >
          <RiFileCopyLine className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  </div>
);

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
  onRefreshAttributes,
  handleSaveProduct,
}) => {
  const activeSizes = sizes.filter((s: any) => s.isActive !== false);
  const activeColors = colors.filter((c: any) => c.isActive !== false);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-3xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-brand text-xl font-bold text-ink">
              {editingId ? 'Edit Product (Shared Catalog)' : 'Add New Product (Shared Catalog)'}
            </h2>
            <p className="text-[11px] font-medium text-muted">
              Synchronized directly with CRM Inventory &amp; POS using the same canonical product record.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
          {/* 1. Product Classification */}
          <div className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="font-bold uppercase text-ink">1. Product Classification</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
          </div>

          {/* 2. Basic Product Information & Auto-Generated Codes */}
          <div className="space-y-3 rounded-xl border border-line p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold uppercase text-ink">2. Basic Product Information</h3>
              <span className="rounded bg-[#EBF7F4] px-2 py-0.5 text-[10px] font-bold text-[#057A70]">
                Codes Auto-Generated by Backend
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <AutoCodeField label="Pattern Code" value={form.patternCode} />
              <AutoCodeField label="Product Code (SKU)" value={form.sku} />
              <AutoCodeField label="Item Code" value={form.itemCode} />
            </div>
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
                <label className="mb-1 block font-semibold">Website Display Name</label>
                <input
                  type="text"
                  value={form.websiteDisplayName || ''}
                  onChange={(e) => setForm((p: any) => ({ ...p, websiteDisplayName: e.target.value }))}
                  placeholder="Optional storefront title"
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
                <label className="mb-1 block font-semibold">HSN Code</label>
                <input
                  type="text"
                  value={form.hsnCode || ''}
                  onChange={(e) => setForm((p: any) => ({ ...p, hsnCode: e.target.value }))}
                  placeholder="e.g. 6109"
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 3. Pricing & Tax */}
          <div className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="font-bold uppercase text-ink">3. Pricing &amp; Tax</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block font-semibold">Selling Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  value={form.basePrice}
                  onChange={(e) => setForm((p: any) => ({ ...p, basePrice: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">MRP (₹) *</label>
                <input
                  type="number"
                  min={0}
                  value={form.mrp}
                  onChange={(e) => setForm((p: any) => ({ ...p, mrp: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Cost Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.costPrice}
                  onChange={(e) => setForm((p: any) => ({ ...p, costPrice: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Discount (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.discount}
                  onChange={(e) => setForm((p: any) => ({ ...p, discount: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Tax Type</label>
                <select
                  value={form.taxType || 'Exclusive'}
                  onChange={(e) => setForm((p: any) => ({ ...p, taxType: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                >
                  <option value="Exclusive">Exclusive</option>
                  <option value="Inclusive">Inclusive</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold">GST Tax Type</label>
                <select
                  value={form.gstTaxType || 'GST'}
                  onChange={(e) => setForm((p: any) => ({ ...p, gstTaxType: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                >
                  <option value="GST">GST</option>
                  <option value="IGST">IGST</option>
                  <option value="CGST + SGST">CGST + SGST</option>
                  <option value="Exempt">Exempt (0%)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold">GST Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.taxRate}
                  onChange={(e) => setForm((p: any) => ({ ...p, taxRate: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Alert Stock</label>
                <input
                  type="number"
                  min={0}
                  value={form.alertStock ?? '5'}
                  onChange={(e) => setForm((p: any) => ({ ...p, alertStock: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 4. Description & Specifications */}
          <div className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="font-bold uppercase text-ink">4. Description &amp; Specifications</h3>
            <div>
              <label className="mb-1 block font-semibold">Short Description</label>
              <textarea
                rows={2}
                value={form.shortDescription || ''}
                onChange={(e) => setForm((p: any) => ({ ...p, shortDescription: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Full Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((p: any) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* 5. Product Image Gallery */}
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

          {/* 6. Product Variants (using shared Size & Color masters) */}
          {!editingId && (
            <div className="space-y-3 rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold uppercase text-ink">6. Product Variants (Shared Masters)</h3>
                <div className="flex items-center gap-2">
                  {onRefreshAttributes && (
                    <button
                      type="button"
                      onClick={onRefreshAttributes}
                      title="Refresh active sizes & colors"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2 py-1 text-[11px] font-semibold text-muted hover:text-ink"
                    >
                      <RiRefreshLine className="h-3.5 w-3.5" /> Refresh
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p: any) => ({
                        ...p,
                        variants: [
                          ...p.variants,
                          {
                            sku: '',
                            size: activeSizes[0]?.label || activeSizes[0]?.name || 'Free',
                            color: activeColors[0]?.label || activeColors[0]?.name || 'Default',
                            sellingPrice: p.basePrice,
                            mrp: p.mrp,
                            stock: '10',
                            barcode: '',
                          },
                        ],
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-2.5 py-1 font-semibold text-white"
                  >
                    <RiAddLine className="h-3.5 w-3.5" /> Add Variant
                  </button>
                </div>
              </div>
              {form.variants.map((v: any, idx: number) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 items-center gap-2 rounded-lg bg-surface p-3 sm:grid-cols-6"
                >
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-muted">Size</label>
                    <select
                      value={v.size}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], size: e.target.value };
                        setForm((p: any) => ({ ...p, variants: next }));
                      }}
                      className="w-full rounded-lg border border-line bg-white px-2 py-1.5"
                    >
                      {activeSizes.length === 0 && <option value={v.size || 'Free'}>{v.size || 'No active sizes'}</option>}
                      {activeSizes.map((s: any) => (
                        <option key={s.id} value={s.label || s.name}>
                          {s.label || s.name}{s.code ? ` (${s.code})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-muted">Color</label>
                    <select
                      value={v.color}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], color: e.target.value };
                        setForm((p: any) => ({ ...p, variants: next }));
                      }}
                      className="w-full rounded-lg border border-line bg-white px-2 py-1.5"
                    >
                      {activeColors.length === 0 && <option value={v.color || 'Default'}>{v.color || 'No active colors'}</option>}
                      {activeColors.map((c: any) => (
                        <option key={c.id} value={c.label || c.name}>
                          {c.label || c.name}{c.colorHex ? ` (${c.colorHex})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-muted">Price (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={v.sellingPrice}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], sellingPrice: e.target.value };
                        setForm((p: any) => ({ ...p, variants: next }));
                      }}
                      className="w-full rounded-lg border border-line bg-white px-2 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-muted">Stock</label>
                    <input
                      type="number"
                      min={0}
                      value={v.stock}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], stock: e.target.value };
                        setForm((p: any) => ({ ...p, variants: next }));
                      }}
                      className="w-full rounded-lg border border-line bg-white px-2 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] font-bold text-muted">SKU / Barcode</label>
                    <span className="inline-flex rounded bg-[#EBF7F4] px-2 py-1.5 text-[10px] font-bold text-[#057A70]">
                      Auto-generated
                    </span>
                  </div>
                  <div className="flex justify-end pt-3">
                    {form.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p: any) => ({
                            ...p,
                            variants: p.variants.filter((_: any, i: number) => i !== idx),
                          }))
                        }
                        title="Remove Variant"
                        className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <RiDeleteBinLine className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 7. Product Status, Storefront Visibility & SEO */}
          <div className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="font-bold uppercase text-ink">7. Status, Storefront Visibility &amp; SEO</h3>
            <div>
              <label className="mb-1 block font-semibold">Product Status</label>
              <select
                value={form.status || 'ACTIVE'}
                onChange={(e) => setForm((p: any) => ({ ...p, status: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm sm:w-56"
              >
                <option value="ACTIVE">Active / Published</option>
                <option value="DRAFT">Draft</option>
                <option value="INACTIVE">Inactive</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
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
};
