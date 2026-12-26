import React, { useEffect, useState } from 'react';
import { RiCloseLine, RiDeleteBin6Line, RiUploadCloud2Line } from '@remixicon/react';

interface CategoryDrawerProps {
  setCatDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleSaveCategory: (e: React.FormEvent<Element>) => Promise<void>;
  editingCat: any;
  catForm: any;
  setCatForm: React.Dispatch<any>;
  allCategories: any[];
  handleUpload: (file: File) => Promise<void>;
  saving: boolean;
}

export const CategoryDrawer: React.FC<CategoryDrawerProps> = ({
  setCatDrawerOpen,
  handleSaveCategory,
  editingCat,
  catForm,
  setCatForm,
  allCategories,
  handleUpload,
  saving,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [catForm.imageUrl]);

  return (
  <div
    className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
    onClick={() => setCatDrawerOpen(false)}
  >
    <form
      onSubmit={handleSaveCategory}
      onClick={(e) => e.stopPropagation()}
      className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-brand text-xl font-bold text-ink">
          {editingCat ? 'Edit Category' : 'Add Category'}
        </h2>
        <button
          type="button"
          onClick={() => setCatDrawerOpen(false)}
          className="cursor-pointer p-1.5"
        >
          <RiCloseLine className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
        <div>
          <label className="mb-1 block font-semibold">Category Name *</label>
          <input
            type="text"
            value={catForm.name}
            onChange={(e) => setCatForm((p: any) => ({ ...p, name: e.target.value }))}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Slug (auto if blank)</label>
          <input
            type="text"
            value={catForm.slug}
            onChange={(e) => setCatForm((p: any) => ({ ...p, slug: e.target.value }))}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold">Parent Category</label>
            <select
              value={catForm.parentId}
              onChange={(e) => setCatForm((p: any) => ({ ...p, parentId: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            >
              <option value="">None (Root Category)</option>
              {allCategories
                .filter((c) => c.id !== editingCat?.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Display Order</label>
            <input
              type="number"
              value={catForm.displayOrder}
              onChange={(e) => setCatForm((p: any) => ({ ...p, displayOrder: e.target.value }))}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block font-semibold">Description</label>
          <textarea
            rows={3}
            value={catForm.description}
            onChange={(e) => setCatForm((p: any) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>

        {editingCat && (
          <div className="rounded-xl border border-line bg-surface p-3">
            <label className="mb-2 block font-semibold">Category Image</label>
            <div className="flex flex-wrap items-center gap-3">
              {catForm.imageUrl && !imgError && (
                <img
                  src={catForm.imageUrl}
                  alt={catForm.name || 'Category preview'}
                  onError={() => setImgError(true)}
                  className="h-14 w-14 rounded-lg border border-line bg-white object-cover"
                />
              )}
              {catForm.imageUrl && imgError && (
                <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-1 text-center text-[10px] font-semibold text-rose-600">
                  Broken URL
                </div>
              )}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-3 py-1.5 font-semibold text-white">
                <RiUploadCloud2Line className="h-3.5 w-3.5" />
                {catForm.imageUrl ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
              {catForm.imageUrl && (
                <button
                  type="button"
                  onClick={() => setCatForm((p: any) => ({ ...p, imageUrl: '' }))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <RiDeleteBin6Line className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-2">
          {[
            { key: 'isActive', label: 'Active' },
            { key: 'isFeatured', label: 'Featured Category' },
            { key: 'showOnWebsite', label: 'Show on Website' },
            { key: 'showOnCustomerApp', label: 'Show on App' },
          ].map((t) => (
            <label key={t.key} className="flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={Boolean(catForm[t.key])}
                onChange={(e) => setCatForm((p: any) => ({ ...p, [t.key]: e.target.checked }))}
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
          onClick={() => setCatDrawerOpen(false)}
          className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white"
        >
          {saving ? 'Saving...' : 'Save Category'}
        </button>
      </div>
    </form>
  </div>
  );
};
