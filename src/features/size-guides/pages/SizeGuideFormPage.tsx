import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  RiAddLine,
  RiArrowDownSLine,
  RiArrowLeftLine,
  RiArrowUpSLine,
  RiCheckLine,
  RiDeleteBin6Line,
  RiErrorWarningLine,
  RiSaveLine,
  RiUploadCloud2Line,
} from '@remixicon/react';
import { categoriesApi } from '@/features/categories/api/categories.api';
import { productsApi } from '@/features/products/api/products.api';
import {
  sizeGuidesApi,
  type MeasurementUnit,
  type SizeGuideColumn,
  type SizeGuideDisplayType,
  type SizeGuideRow,
} from '../api/sizeGuides.api';

const makeId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

export const SizeGuideFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'desktop' | 'mobile' | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [genderAgeGroup, setGenderAgeGroup] = useState('');
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>('INCHES');
  const [displayType, setDisplayType] = useState<SizeGuideDisplayType>('TABLE');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [instructions, setInstructions] = useState('');
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [mobileImageUrl, setMobileImageUrl] = useState<string | null>(null);

  const [columns, setColumns] = useState<SizeGuideColumn[]>([
    { id: makeId('col'), columnName: 'Shoulder', displayOrder: 0 },
    { id: makeId('col'), columnName: 'Chest', displayOrder: 1 },
    { id: makeId('col'), columnName: 'Length', displayOrder: 2 },
  ]);
  const [rows, setRows] = useState<SizeGuideRow[]>([
    { id: makeId('row'), sizeLabel: '', measurementValues: {}, displayOrder: 0 },
  ]);

  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [subcategoryIds, setSubcategoryIds] = useState<string[]>([]);
  const [productIds, setProductIds] = useState<string[]>([]);
  const [productSearch, setProductSearch] = useState('');

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    let active = true;
    const loadRefs = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          categoriesApi.list({ page: 1, limit: 100 }),
          productsApi.list({ page: 1, limit: 100 }),
        ]);
        if (!active) return;
        setAllCategories(catRes.data || []);
        setAllProducts(prodRes.data || []);
      } catch {
        // non-blocking
      }
    };
    void loadRefs();

    if (id) {
      setLoading(true);
      sizeGuidesApi
        .getById(id)
        .then((res) => {
          if (!active || !res.data) return;
          const g = res.data;
          setName(g.name || '');
          setDescription(g.description || '');
          setGenderAgeGroup(g.genderAgeGroup || '');
          setMeasurementUnit(g.measurementUnit || 'INCHES');
          setDisplayType(g.displayType || 'TABLE');
          setDisplayOrder(String(g.displayOrder ?? 0));
          setIsActive(Boolean(g.isActive));
          setInstructions(g.instructions || '');
          setNotes(g.notes || '');
          setImageUrl(g.imageUrl || null);
          setMobileImageUrl(g.mobileImageUrl || null);
          setColumns(g.columns || []);
          setRows(g.rows || []);
          setCategoryIds(g.categoryIds || []);
          setSubcategoryIds(g.subcategoryIds || []);
          setProductIds(g.productIds || []);
        })
        .catch((err) => {
          if (active) showToast('error', err instanceof Error ? err.message : 'Failed to load size guide');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    return () => {
      active = false;
    };
  }, [id]);

  const toggleId = (setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setList((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const addColumn = () => {
    setColumns((prev) => [
      ...prev,
      { id: makeId('col'), columnName: `Column ${prev.length + 1}`, displayOrder: prev.length },
    ]);
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const next = [...arr];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return arr;
    [next[idx], next[target]] = [next[target], next[idx]];
    return next;
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: makeId('row'), sizeLabel: '', measurementValues: {}, displayOrder: prev.length },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('error', 'Size Guide Name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        genderAgeGroup: genderAgeGroup.trim() || null,
        measurementUnit,
        displayType,
        displayOrder: Number(displayOrder || 0),
        isActive,
        instructions: instructions.trim() || null,
        notes: notes.trim() || null,
        imageUrl: imageUrl || null,
        mobileImageUrl: mobileImageUrl || null,
        columns: columns
          .filter((c) => c.columnName.trim())
          .map((c, idx) => ({ ...c, columnName: c.columnName.trim(), displayOrder: idx })),
        rows: rows
          .filter((r) => r.sizeLabel.trim())
          .map((r, idx) => ({ ...r, sizeLabel: r.sizeLabel.trim(), displayOrder: idx })),
        categoryIds,
        subcategoryIds,
        productIds,
      };
      if (isEdit && id) {
        await sizeGuidesApi.update(id, payload);
        showToast('success', 'Size guide updated successfully.');
      } else {
        const res = await sizeGuidesApi.create(payload);
        showToast('success', 'Size guide created successfully.');
        navigate(`/size-guides/${res.data.id}/edit`, { replace: true });
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save size guide');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file: File, target: 'desktop' | 'mobile') => {
    if (!id) {
      showToast('error', 'Please save the size guide first before uploading images.');
      return;
    }
    setUploading(target);
    try {
      const res = await sizeGuidesApi.uploadImage(id, file, target);
      if (target === 'mobile') setMobileImageUrl(res.data.mobileImageUrl);
      else setImageUrl(res.data.imageUrl);
      showToast('success', `${target === 'mobile' ? 'Mobile' : 'Desktop'} image uploaded.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(null);
    }
  };

  const handleImageRemove = async (target: 'desktop' | 'mobile') => {
    if (!id) return;
    try {
      await sizeGuidesApi.removeImage(id, target);
      if (target === 'mobile') setMobileImageUrl(null);
      else setImageUrl(null);
      showToast('success', 'Image removed.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to remove image');
    }
  };

  const rootCategories = allCategories.filter((c) => !c.parentId);
  const subCategories = allCategories.filter((c) => Boolean(c.parentId));
  const filteredProducts = allProducts.filter(
    (p) =>
      !productSearch.trim() ||
      `${p.name} ${p.primarySku || ''}`.toLowerCase().includes(productSearch.trim().toLowerCase()),
  );

  if (loading) {
    return <div className="p-8 text-center text-sm text-ink-muted">Loading size guide...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink">
            {isEdit ? 'Edit Size Guide' : 'Add Size Guide'}
          </h1>
          <p className="text-xs text-ink-muted">
            Configure dynamic measurement tables, images, and product/category assignments.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate('/size-guides')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold hover:bg-surface"
          >
            <RiArrowLeftLine className="h-4 w-4" />
            Back to List
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            <RiSaveLine className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Size Guide'}
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {toast.type === 'success' ? <RiCheckLine className="h-4 w-4" /> : <RiErrorWarningLine className="h-4 w-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Basic Info */}
      <div className="rounded-2xl border border-line bg-white p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-ink">Basic Information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Size Guide Name *</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Slim Shirts Size Chart"
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Gender / Age Group</label>
            <input
              type="text"
              value={genderAgeGroup}
              onChange={(e) => setGenderAgeGroup(e.target.value)}
              placeholder="e.g. Boys 2-10 Years"
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Measurement Unit</label>
            <select
              value={measurementUnit}
              onChange={(e) => setMeasurementUnit(e.target.value as MeasurementUnit)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            >
              <option value="INCHES">Inches</option>
              <option value="CM">Centimeters (CM)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Display Type</label>
            <select
              value={displayType}
              onChange={(e) => setDisplayType(e.target.value as SizeGuideDisplayType)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            >
              <option value="TABLE">Dynamic Table</option>
              <option value="IMAGE">Uploaded Image</option>
              <option value="BOTH">Both (Table &amp; Image)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Display Order</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 self-end pb-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            Active (Visible on Storefront)
          </label>
        </div>
      </div>

      {/* Dynamic Table Editor */}
      {(displayType === 'TABLE' || displayType === 'BOTH') && (
        <div className="rounded-2xl border border-line bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-ink">Dynamic Measurement Table</h2>
              <p className="text-xs text-ink-muted">Add, rename, reorder, or remove any measurement columns &amp; rows.</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={addColumn}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-brand px-3 py-1.5 text-xs font-semibold text-brand hover:bg-[#EBF7F4]"
              >
                <RiAddLine className="h-4 w-4" />
                Add Column
              </button>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                <RiAddLine className="h-4 w-4" />
                Add Size Row
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#EAF6F2]">
                  <th className="min-w-[130px] px-3 py-2 font-bold">Size Label</th>
                  {columns.map((col, idx) => (
                    <th key={col.id} className="min-w-[140px] px-3 py-2">
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={col.columnName}
                          onChange={(e) =>
                            setColumns((prev) =>
                              prev.map((c) => (c.id === col.id ? { ...c, columnName: e.target.value } : c)),
                            )
                          }
                          className="w-full rounded-lg border border-line bg-white px-2 py-1 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => setColumns((prev) => moveItem(prev, idx, -1))}
                          className="cursor-pointer rounded p-0.5 hover:bg-white"
                          title="Move left"
                        >
                          <RiArrowUpSLine className="h-3.5 w-3.5 -rotate-90" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setColumns((prev) => prev.filter((c) => c.id !== col.id))}
                          className="cursor-pointer rounded p-0.5 text-rose-600 hover:bg-rose-50"
                          title="Remove column"
                        >
                          <RiDeleteBin6Line className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                  <th className="w-20 px-3 py-2 text-right font-bold">Row</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r, rIdx) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={r.sizeLabel}
                        placeholder="e.g. 36 / M"
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((x) => (x.id === r.id ? { ...x, sizeLabel: e.target.value } : x)),
                          )
                        }
                        className="w-full rounded-lg border border-line px-2 py-1.5 text-xs font-bold"
                      />
                    </td>
                    {columns.map((col) => (
                      <td key={col.id} className="px-3 py-2">
                        <input
                          type="text"
                          value={r.measurementValues[col.id] ?? ''}
                          placeholder="0.0"
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((x) =>
                                x.id === r.id
                                  ? {
                                      ...x,
                                      measurementValues: { ...x.measurementValues, [col.id]: e.target.value },
                                    }
                                  : x,
                              ),
                            )
                          }
                          className="w-full rounded-lg border border-line px-2 py-1.5 text-xs tabular-nums"
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setRows((prev) => moveItem(prev, rIdx, -1))}
                          className="cursor-pointer rounded p-1 hover:bg-surface"
                          title="Move up"
                        >
                          <RiArrowUpSLine className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRows((prev) => moveItem(prev, rIdx, 1))}
                          className="cursor-pointer rounded p-1 hover:bg-surface"
                          title="Move down"
                        >
                          <RiArrowDownSLine className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
                          className="cursor-pointer rounded p-1 text-rose-600 hover:bg-rose-50"
                          title="Delete row"
                        >
                          <RiDeleteBin6Line className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Image Upload Section */}
      {(displayType === 'IMAGE' || displayType === 'BOTH') && (
        <div className="rounded-2xl border border-line bg-white p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-ink">Size Chart Images</h2>
          {!isEdit && (
            <p className="text-xs text-amber-700">
              Save the size guide first, then upload desktop &amp; mobile size chart images.
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {([
              { key: 'desktop' as const, label: 'Desktop Size Chart Image', url: imageUrl },
              { key: 'mobile' as const, label: 'Mobile Size Chart Image (Optional)', url: mobileImageUrl },
            ]).map((slot) => (
              <div key={slot.key} className="rounded-xl border border-line bg-surface p-4 space-y-3">
                <p className="text-xs font-bold text-ink">{slot.label}</p>
                {slot.url && (
                  <img
                    src={slot.url}
                    alt={slot.label}
                    className="max-h-56 w-full rounded-lg border border-line bg-white object-contain"
                  />
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark">
                    <RiUploadCloud2Line className="h-4 w-4" />
                    {uploading === slot.key ? 'Uploading...' : slot.url ? 'Replace' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={!isEdit || uploading !== null}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleImageUpload(file, slot.key);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {slot.url && (
                    <button
                      type="button"
                      onClick={() => void handleImageRemove(slot.key)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <RiDeleteBin6Line className="h-4 w-4" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes & Instructions */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Measurement Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. All units are in inches. Tolerance ±0.5 inch."
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">How to Measure Instructions</label>
          <textarea
            rows={2}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Measure chest across the fullest part..."
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Assignments */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-white p-5 lg:grid-cols-3">
        <div>
          <h3 className="mb-2 text-xs font-extrabold text-ink uppercase">Categories (Priority 3)</h3>
          <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-line p-3 text-xs">
            {rootCategories.map((c) => (
              <label key={c.id} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={categoryIds.includes(String(c.id))}
                  onChange={() => toggleId(setCategoryIds, String(c.id))}
                  className="h-3.5 w-3.5 accent-brand"
                />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-xs font-extrabold text-ink uppercase">Subcategories (Priority 2)</h3>
          <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-line p-3 text-xs">
            {subCategories.length === 0 ? (
              <p className="text-ink-muted">No subcategories available.</p>
            ) : (
              subCategories.map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={subcategoryIds.includes(String(c.id))}
                    onChange={() => toggleId(setSubcategoryIds, String(c.id))}
                    className="h-3.5 w-3.5 accent-brand"
                  />
                  <span>{c.name}</span>
                </label>
              ))
            )}
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-xs font-extrabold text-ink uppercase">Products (Priority 1)</h3>
          <input
            type="text"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            placeholder="Filter products..."
            className="mb-2 w-full rounded-lg border border-line px-2.5 py-1.5 text-xs"
          />
          <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-line p-3 text-xs">
            {filteredProducts.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={productIds.includes(String(p.id))}
                  onChange={() => toggleId(setProductIds, String(p.id))}
                  className="h-3.5 w-3.5 accent-brand"
                />
                <span className="truncate">{p.name}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
};
