import React, { useEffect, useState } from 'react';
import {
  RiAddLine,
  RiDeleteBin6Line,
  RiPaletteLine,
  RiRulerLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiCloseLine,
  RiPriceTag3Line,
} from '@remixicon/react';
import { productsApi } from '../api/products.api';
import { useAdminAuth } from '@/features/auth/context/AuthContext';

export const AttributesPage: React.FC = () => {
  const { hasPermission } = useAdminAuth();
  const canCreate = hasPermission('products.create');
  const canUpdate = hasPermission('products.update');
  const canDelete = hasPermission('products.delete');

  const [tab, setTab] = useState<'sizes' | 'colors' | 'dynamic'>('sizes');
  const [sizes, setSizes] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [attributes, setAttributes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [newSize, setNewSize] = useState({ label: '', value: '', displayOrder: '0' });
  const [newColor, setNewColor] = useState({
    label: '',
    value: '',
    colorHex: '#3C9F89',
    displayOrder: '0',
  });
  const [newAttrName, setNewAttrName] = useState('');

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, cRes, aRes] = await Promise.all([
        productsApi.listSizes(),
        productsApi.listColors(),
        productsApi.listAttributes(),
      ]);
      setSizes(sRes.data || []);
      setColors(cRes.data || []);
      setAttributes(aRes.data || []);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load attributes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleAddSize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSize.label.trim()) return;
    try {
      await productsApi.createSize({
        label: newSize.label.trim(),
        value: newSize.value.trim() || newSize.label.trim(),
        displayOrder: Number(newSize.displayOrder || 0),
      });
      setNewSize({ label: '', value: '', displayOrder: '0' });
      showToast('success', 'Size added.');
      await loadAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to add size');
    }
  };

  const handleAddColor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColor.label.trim()) return;
    try {
      await productsApi.createColor({
        label: newColor.label.trim(),
        value: newColor.value.trim() || newColor.label.trim(),
        colorHex: newColor.colorHex,
        displayOrder: Number(newColor.displayOrder || 0),
      });
      setNewColor({ label: '', value: '', colorHex: '#3C9F89', displayOrder: '0' });
      showToast('success', 'Color added.');
      await loadAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to add color');
    }
  };

  const handleDeleteValue = async (type: 'size' | 'color', id: string) => {
    try {
      if (type === 'size') await productsApi.deleteSize(id);
      else await productsApi.deleteColor(id);
      showToast('success', `${type} deleted.`);
      await loadAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : `Failed to delete ${type}`);
    }
  };

  const handleToggleValue = async (type: 'size' | 'color', item: any) => {
    if (!canUpdate) return;
    try {
      if (type === 'size') await productsApi.updateSize(item.id, { isActive: !item.isActive });
      else await productsApi.updateColor(item.id, { isActive: !item.isActive });
      await loadAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleCreateAttribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttrName.trim()) return;
    try {
      await productsApi.createAttribute({ name: newAttrName.trim(), type: 'TEXT' });
      setNewAttrName('');
      showToast('success', 'Custom product attribute created.');
      await loadAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create attribute');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
          Size, Color &amp; Product Attributes
        </h1>
        <p className="mt-0.5 text-sm text-ink-muted">
          Configure sizes, color swatches, and dynamic product attributes for Hopkid kids fashion
          variants.
        </p>
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <RiCheckLine className="h-4 w-4" />
            ) : (
              <RiErrorWarningLine className="h-4 w-4" />
            )}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
            <RiCloseLine className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'sizes' as const, label: `Sizes (${sizes.length})`, icon: RiRulerLine },
          { id: 'colors' as const, label: `Colors (${colors.length})`, icon: RiPaletteLine },
          {
            id: 'dynamic' as const,
            label: `Dynamic Attributes (${attributes.length})`,
            icon: RiPriceTag3Line,
          },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-brand text-white'
                  : 'border border-line bg-white text-ink-muted hover:bg-surface'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-line bg-white" />
      ) : tab === 'sizes' ? (
        <div className="space-y-4">
          {canCreate && (
            <form
              onSubmit={handleAddSize}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-4"
            >
              <input
                type="text"
                value={newSize.label}
                onChange={(e) => setNewSize((p) => ({ ...p, label: e.target.value }))}
                placeholder="Size Label (e.g. 2-3 Years)"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newSize.value}
                onChange={(e) => setNewSize((p) => ({ ...p, value: e.target.value }))}
                placeholder="Code (e.g. 2-3Y)"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={newSize.displayOrder}
                onChange={(e) => setNewSize((p) => ({ ...p, displayOrder: e.target.value }))}
                placeholder="Order"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                <RiAddLine className="h-4 w-4" />
                Add Size
              </button>
            </form>
          )}

          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                  <th className="px-4 py-3">Label</th>
                  <th className="px-4 py-3">Value Code</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {sizes.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-semibold text-ink">{s.label}</td>
                    <td className="px-4 py-3 font-mono text-ink-muted">{s.value}</td>
                    <td className="px-4 py-3 text-ink-muted">{s.displayOrder}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleValue('size', s)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          s.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {s.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteValue('size', s.id)}
                          className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 text-rose-600 hover:bg-rose-50"
                        >
                          <RiDeleteBin6Line className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'colors' ? (
        <div className="space-y-4">
          {canCreate && (
            <form
              onSubmit={handleAddColor}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-5"
            >
              <input
                type="text"
                value={newColor.label}
                onChange={(e) => setNewColor((p) => ({ ...p, label: e.target.value }))}
                placeholder="Color Name (e.g. Coral Pink)"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newColor.value}
                onChange={(e) => setNewColor((p) => ({ ...p, value: e.target.value }))}
                placeholder="Code"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <div className="flex items-center gap-2 rounded-xl border border-line px-3 py-1">
                <input
                  type="color"
                  value={newColor.colorHex}
                  onChange={(e) => setNewColor((p) => ({ ...p, colorHex: e.target.value }))}
                  className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                />
                <span className="font-mono text-xs">{newColor.colorHex}</span>
              </div>
              <input
                type="number"
                value={newColor.displayOrder}
                onChange={(e) => setNewColor((p) => ({ ...p, displayOrder: e.target.value }))}
                placeholder="Order"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                <RiAddLine className="h-4 w-4" />
                Add Color
              </button>
            </form>
          )}

          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                  <th className="px-4 py-3">Swatch</th>
                  <th className="px-4 py-3">Color Name</th>
                  <th className="px-4 py-3">Hex Code</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {colors.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <span
                        className="inline-block h-5 w-5 rounded-full border border-slate-300"
                        style={{ backgroundColor: c.colorHex || '#CCCCCC' }}
                      />
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">{c.label}</td>
                    <td className="px-4 py-3 font-mono text-ink-muted">{c.colorHex || '—'}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleValue('color', c)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          c.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteValue('color', c.id)}
                          className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 text-rose-600 hover:bg-rose-50"
                        >
                          <RiDeleteBin6Line className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {canCreate && (
            <form
              onSubmit={handleCreateAttribute}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row"
            >
              <input
                type="text"
                value={newAttrName}
                onChange={(e) => setNewAttrName(e.target.value)}
                placeholder="New Attribute Name (e.g. Fabric, Season, Age Group)"
                className="flex-1 rounded-xl border border-line px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                <RiAddLine className="h-4 w-4" />
                Create Attribute
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {attributes.map((attr) => (
              <div key={attr.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-brand text-base font-bold text-ink">{attr.name}</h3>
                  <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                    {attr.code}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {(attr.values || []).length} configured value(s)
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
