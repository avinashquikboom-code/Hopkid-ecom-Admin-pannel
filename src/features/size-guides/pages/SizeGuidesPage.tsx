import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RiAddLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBin6Line,
  RiEditLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiRulerLine,
  RiSearchLine,
} from '@remixicon/react';
import { categoriesApi } from '@/features/categories/api/categories.api';
import { useAdminAuth } from '@/features/auth/context/AuthContext';
import { sizeGuidesApi, type SizeGuide } from '../api/sizeGuides.api';

export const SizeGuidesPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAdminAuth();
  const canCreate = hasPermission('categories.create');
  const canUpdate = hasPermission('categories.update');
  const canDelete = hasPermission('categories.delete');

  const [guides, setGuides] = useState<SizeGuide[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewGuide, setPreviewGuide] = useState<SizeGuide | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, catRes] = await Promise.all([
        sizeGuidesApi.list({
          page,
          limit: 20,
          search: search.trim() || undefined,
          categoryId: categoryFilter || undefined,
          isActive: statusFilter || undefined,
        }),
        categoriesApi.list({ page: 1, limit: 100 }),
      ]);
      setGuides(res.data || []);
      if (res.meta) setMeta(res.meta);
      setCategories(catRes.data || []);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load size guides');
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggleStatus = async (g: SizeGuide) => {
    try {
      await sizeGuidesApi.updateStatus(g.id, !g.isActive);
      showToast('success', `"${g.name}" is now ${!g.isActive ? 'Active' : 'Inactive'}.`);
      await load();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDelete = async (g: SizeGuide) => {
    if (!window.confirm(`Delete size guide "${g.name}"?`)) return;
    try {
      await sizeGuidesApi.delete(g.id);
      showToast('success', 'Size guide deleted.');
      await load();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">Size Guides</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Create dynamic measurement tables and image-based size charts for website &amp; mobile app.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => navigate('/size-guides/new')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            <RiAddLine className="h-4 w-4" />
            Add Size Guide
          </button>
        )}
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

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search size guide name..."
            className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-xs"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                <th className="px-4 py-3">Size Guide Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Subcategory</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Sizes</th>
                <th className="px-4 py-3">Type / Unit</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-ink-muted">
                    Loading...
                  </td>
                </tr>
              ) : guides.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-ink-muted">
                    <RiRulerLine className="mx-auto mb-2 h-8 w-8 text-[#CBD5E1]" />
                    No size guides found. Click &ldquo;Add Size Guide&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                guides.map((g) => (
                  <tr key={g.id} className="hover:bg-brand/5">
                    <td className="px-4 py-3 font-bold text-ink">
                      <div className="flex items-center gap-2.5">
                        {g.imageUrl ? (
                          <img
                            src={g.imageUrl}
                            alt={g.name}
                            className="h-9 w-9 rounded-lg border border-line object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EBF7F4] text-brand">
                            <RiRulerLine className="h-4 w-4" />
                          </div>
                        )}
                        <div>
                          <div>{g.name}</div>
                          {g.genderAgeGroup && (
                            <div className="text-[10px] font-medium text-ink-muted">
                              {g.genderAgeGroup}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {g.categories?.length ? g.categories.map((c) => c.name).join(', ') : '—'}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {g.subcategories?.length ? g.subcategories.map((c) => c.name).join(', ') : '—'}
                    </td>
                    <td className="px-4 py-3 font-semibold">{g.productIds.length}</td>
                    <td className="px-4 py-3 font-semibold">{g.sizeCount}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {g.displayType} · {g.measurementUnit}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={!canUpdate}
                        onClick={() => void handleToggleStatus(g)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          g.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {g.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {new Date(g.updatedAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          title="Preview"
                          onClick={() => setPreviewGuide(g)}
                          className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                        >
                          <RiEyeLine className="h-3.5 w-3.5" />
                        </button>
                        {canUpdate && (
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => navigate(`/size-guides/${g.id}/edit`)}
                            className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                          >
                            <RiEditLine className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => void handleDelete(g)}
                            className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <RiDeleteBin6Line className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs">
          <span>
            Page {meta.page} of {meta.totalPages} ({meta.total} total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setPreviewGuide(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-brand text-xl font-bold text-ink">{previewGuide.name}</h2>
                <p className="text-xs text-ink-muted">
                  All measurements in {previewGuide.measurementUnit === 'CM' ? 'centimeters (cm)' : 'inches'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewGuide(null)}
                className="cursor-pointer rounded-lg p-1.5 hover:bg-surface"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            {(previewGuide.displayType === 'IMAGE' || previewGuide.displayType === 'BOTH') &&
              previewGuide.imageUrl && (
                <img
                  src={previewGuide.imageUrl}
                  alt={previewGuide.name}
                  className="max-h-80 w-full rounded-xl border border-line object-contain bg-surface"
                />
              )}
            {(previewGuide.displayType === 'TABLE' || previewGuide.displayType === 'BOTH') &&
              previewGuide.columns.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-line">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#EAF6F2] text-ink font-bold">
                        <th className="px-4 py-2.5">Size</th>
                        {previewGuide.columns.map((col) => (
                          <th key={col.id} className="px-4 py-2.5 text-right">
                            {col.columnName}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {previewGuide.rows.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-2 font-bold text-ink">{r.sizeLabel}</td>
                          {previewGuide.columns.map((col) => (
                            <td key={col.id} className="px-4 py-2 text-right tabular-nums text-ink-muted">
                              {r.measurementValues[col.id] ?? r.measurementValues[col.columnName] ?? '—'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            {previewGuide.notes && (
              <p className="text-xs italic text-ink-muted">{previewGuide.notes}</p>
            )}
            {previewGuide.instructions && (
              <div className="rounded-xl bg-surface p-3 text-xs text-ink-muted">
                <strong className="text-ink">How to Measure:</strong> {previewGuide.instructions}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
