import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  RiFolder3Line,
  RiAwardLine,
  RiAddLine,
  RiSearchLine,
  RiEditLine,
  RiDeleteBin6Line,
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiUploadCloud2Line,
  RiGitBranchLine,
} from '@remixicon/react';
import { categoriesApi } from '../services/categories.api';
import { brandsApi } from '../services/brands.api';
import { useAdminAuth } from '../context/AuthContext';

export const CategoriesPage: React.FC = () => {
  const location = useLocation();
  const { hasPermission } = useAdminAuth();
  const canCreate = hasPermission('categories.create');
  const canUpdate = hasPermission('categories.update');
  const canDelete = hasPermission('categories.delete');

  const [tab, setTab] = useState<'categories' | 'brands'>(
    location.pathname === '/brands' ? 'brands' : 'categories'
  );
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Categories state
  const [categories, setCategories] = useState<any[]>([]);
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [catStats, setCatStats] = useState({
    totalCategories: 0,
    activeCategories: 0,
    inactiveCategories: 0,
    totalSubcategories: 0,
    categoriesWithoutProducts: 0,
  });
  const [catMeta, setCatMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [catSearch, setCatSearch] = useState('');
  const [catStatus, setCatStatus] = useState('');
  const [catParent, setCatParent] = useState('');
  const [catPage, setCatPage] = useState(1);
  const [catLoading, setCatLoading] = useState(true);

  // Category drawer
  const [catDrawerOpen, setCatDrawerOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<any | null>(null);
  const [catForm, setCatForm] = useState<any>({
    name: '',
    slug: '',
    description: '',
    parentId: '',
    displayOrder: '0',
    isActive: true,
    isFeatured: false,
    showOnWebsite: true,
    showOnCustomerApp: true,
    imageUrl: '',
  });

  // Brands state
  const [brands, setBrands] = useState<any[]>([]);
  const [brandStats, setBrandStats] = useState({
    totalBrands: 0,
    activeBrands: 0,
    inactiveBrands: 0,
    brandsWithProducts: 0,
    brandsWithoutProducts: 0,
  });
  const [brandMeta, setBrandMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [brandSearch, setBrandSearch] = useState('');
  const [brandStatus, setBrandStatus] = useState('');
  const [brandPage, setBrandPage] = useState(1);
  const [brandLoading, setBrandLoading] = useState(true);

  // Brand drawer
  const [brandDrawerOpen, setBrandDrawerOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<any | null>(null);
  const [brandForm, setBrandForm] = useState<any>({
    name: '',
    slug: '',
    description: '',
    websiteUrl: '',
    displayOrder: '0',
    isActive: true,
    showOnWebsite: true,
    showOnCustomerApp: true,
    logoUrl: '',
  });

  const [saving, setSaving] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    if (location.pathname === '/brands') setTab('brands');
    else if (location.pathname === '/categories') setTab('categories');
  }, [location.pathname]);

  const loadCategories = useCallback(async () => {
    setCatLoading(true);
    try {
      const [listRes, statsRes, allRes] = await Promise.all([
        categoriesApi.list({
          page: catPage,
          limit: 20,
          search: catSearch.trim() || undefined,
          isActive: catStatus || undefined,
          parentId: catParent || undefined,
        }),
        categoriesApi.stats(),
        categoriesApi.list({ page: 1, limit: 100 }),
      ]);
      setCategories(listRes.data || []);
      if (listRes.meta) setCatMeta(listRes.meta);
      if (statsRes.data) setCatStats(statsRes.data);
      setAllCategories(allRes.data || []);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setCatLoading(false);
    }
  }, [catPage, catSearch, catStatus, catParent]);

  const loadBrands = useCallback(async () => {
    setBrandLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        brandsApi.list({
          page: brandPage,
          limit: 20,
          search: brandSearch.trim() || undefined,
          isActive: brandStatus || undefined,
        }),
        brandsApi.stats(),
      ]);
      setBrands(listRes.data || []);
      if (listRes.meta) setBrandMeta(listRes.meta);
      if (statsRes.data) setBrandStats(statsRes.data);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load brands');
    } finally {
      setBrandLoading(false);
    }
  }, [brandPage, brandSearch, brandStatus]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    void loadBrands();
  }, [loadBrands]);

  const openCreateCategory = (parentId = '') => {
    setEditingCat(null);
    setCatForm({
      name: '',
      slug: '',
      description: '',
      parentId,
      displayOrder: '0',
      isActive: true,
      isFeatured: false,
      showOnWebsite: true,
      showOnCustomerApp: true,
      imageUrl: '',
    });
    setCatDrawerOpen(true);
  };

  const openEditCategory = (c: any) => {
    setEditingCat(c);
    setCatForm({
      name: c.name || '',
      slug: c.slug || '',
      description: c.description || '',
      parentId: c.parentId || '',
      displayOrder: String(c.displayOrder ?? 0),
      isActive: Boolean(c.isActive),
      isFeatured: Boolean(c.isFeatured),
      showOnWebsite: c.showOnWebsite ?? true,
      showOnCustomerApp: c.showOnCustomerApp ?? true,
      imageUrl: c.imageUrl || '',
    });
    setCatDrawerOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim() || saving) return;
    setSaving(true);
    try {
      const payload = {
        name: catForm.name.trim(),
        slug: catForm.slug.trim() || undefined,
        description: catForm.description.trim() || null,
        parentId: catForm.parentId || null,
        displayOrder: Number(catForm.displayOrder || 0),
        isActive: Boolean(catForm.isActive),
        isFeatured: Boolean(catForm.isFeatured),
        showOnWebsite: Boolean(catForm.showOnWebsite),
        showOnCustomerApp: Boolean(catForm.showOnCustomerApp),
      };
      if (editingCat) {
        await categoriesApi.update(editingCat.id, payload);
        showToast('success', `Category "${payload.name}" updated.`);
      } else {
        await categoriesApi.create(payload);
        showToast('success', `Category "${payload.name}" created.`);
      }
      setCatDrawerOpen(false);
      await loadCategories();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const openCreateBrand = () => {
    setEditingBrand(null);
    setBrandForm({
      name: '',
      slug: '',
      description: '',
      websiteUrl: '',
      displayOrder: '0',
      isActive: true,
      showOnWebsite: true,
      showOnCustomerApp: true,
      logoUrl: '',
    });
    setBrandDrawerOpen(true);
  };

  const openEditBrand = (b: any) => {
    setEditingBrand(b);
    setBrandForm({
      name: b.name || '',
      slug: b.slug || '',
      description: b.description || '',
      websiteUrl: b.websiteUrl || '',
      displayOrder: String(b.displayOrder ?? 0),
      isActive: Boolean(b.isActive),
      showOnWebsite: b.showOnWebsite ?? true,
      showOnCustomerApp: b.showOnCustomerApp ?? true,
      logoUrl: b.logoUrl || '',
    });
    setBrandDrawerOpen(true);
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandForm.name.trim() || saving) return;
    setSaving(true);
    try {
      const payload = {
        name: brandForm.name.trim(),
        slug: brandForm.slug.trim() || undefined,
        description: brandForm.description.trim() || null,
        websiteUrl: brandForm.websiteUrl.trim() || null,
        displayOrder: Number(brandForm.displayOrder || 0),
        isActive: Boolean(brandForm.isActive),
        showOnWebsite: Boolean(brandForm.showOnWebsite),
        showOnCustomerApp: Boolean(brandForm.showOnCustomerApp),
      };
      if (editingBrand) {
        await brandsApi.update(editingBrand.id, payload);
        showToast('success', `Brand "${payload.name}" updated.`);
      } else {
        await brandsApi.create(payload);
        showToast('success', `Brand "${payload.name}" created.`);
      }
      setBrandDrawerOpen(false);
      await loadBrands();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save brand');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Catalog Management
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Manage product categories, subcategories and brands across Hopkid.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => (tab === 'categories' ? openCreateCategory() : openCreateBrand())}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            <RiAddLine className="h-4 w-4" />
            {tab === 'categories' ? 'Add Category' : 'Add Brand'}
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
            {toast.type === 'success' ? <RiCheckLine className="h-4 w-4" /> : <RiErrorWarningLine className="h-4 w-4" />}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
            <RiCloseLine className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Primary Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('categories')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            tab === 'categories'
              ? 'bg-brand text-white'
              : 'border border-line bg-white text-ink-muted hover:bg-surface'
          }`}
        >
          <RiFolder3Line className="h-4 w-4" />
          Categories ({catStats.totalCategories})
        </button>
        <button
          type="button"
          onClick={() => setTab('brands')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            tab === 'brands'
              ? 'bg-brand text-white'
              : 'border border-line bg-white text-ink-muted hover:bg-surface'
          }`}
        >
          <RiAwardLine className="h-4 w-4" />
          Brands ({brandStats.totalBrands})
        </button>
      </div>

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: 'Total Categories', value: catStats.totalCategories, cls: 'text-ink' },
              { label: 'Active', value: catStats.activeCategories, cls: 'text-emerald-600' },
              { label: 'Inactive', value: catStats.inactiveCategories, cls: 'text-slate-500' },
              { label: 'Subcategories', value: catStats.totalSubcategories, cls: 'text-brand' },
              { label: 'Without Products', value: catStats.categoriesWithoutProducts, cls: 'text-amber-600' },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
                <p className="text-[11px] font-semibold text-ink-muted uppercase">{c.label}</p>
                <p className={`mt-1 font-brand text-2xl font-bold ${c.cls}`}>{c.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-3">
            <div className="relative">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={catSearch}
                onChange={(e) => {
                  setCatSearch(e.target.value);
                  setCatPage(1);
                }}
                placeholder="Search category name or slug..."
                className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-xs"
              />
            </div>

            <select
              value={catParent}
              onChange={(e) => {
                setCatParent(e.target.value);
                setCatPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Levels</option>
              <option value="ROOT">Root Categories Only</option>
              {allCategories.filter((c) => !c.parentId).map((c) => (
                <option key={c.id} value={c.id}>Children of {c.name}</option>
              ))}
            </select>

            <select
              value={catStatus}
              onChange={(e) => {
                setCatStatus(e.target.value);
                setCatPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3">Parent</th>
                    <th className="px-4 py-3">Subcategories</th>
                    <th className="px-4 py-3">Products</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {catLoading ? (
                    <tr><td colSpan={8} className="px-4 py-8 text-center text-ink-muted">Loading...</td></tr>
                  ) : categories.length === 0 ? (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-ink-muted">No categories found.</td></tr>
                  ) : (
                    categories.map((c) => (
                      <tr key={c.id} className="hover:bg-brand/5">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {c.imageUrl ? (
                              <img src={c.imageUrl} alt={c.name} className="h-9 w-9 rounded-lg object-cover" />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#94A3B8]">
                                <RiFolder3Line className="h-4 w-4" />
                              </div>
                            )}
                            <span className="font-bold text-ink">{c.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-ink-muted">{c.slug}</td>
                        <td className="px-4 py-3 text-ink-muted">{c.parent?.name || 'Root'}</td>
                        <td className="px-4 py-3 font-semibold">{c.subcategoryCount}</td>
                        <td className="px-4 py-3 font-semibold">{c.productCount}</td>
                        <td className="px-4 py-3">{c.displayOrder}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            disabled={!canUpdate}
                            onClick={async () => {
                              await categoriesApi.updateStatus(c.id, !c.isActive);
                              await loadCategories();
                            }}
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1">
                            {canCreate && (
                              <button
                                type="button"
                                title="Add Subcategory"
                                onClick={() => openCreateCategory(c.id)}
                                className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                              >
                                <RiGitBranchLine className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {canUpdate && (
                              <button
                                type="button"
                                title="Edit"
                                onClick={() => openEditCategory(c)}
                                className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                              >
                                <RiEditLine className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                title="Delete"
                                onClick={async () => {
                                  if (!window.confirm(`Delete category "${c.name}"?`)) return;
                                  try {
                                    await categoriesApi.delete(c.id);
                                    showToast('success', 'Category deleted.');
                                    await loadCategories();
                                  } catch (err) {
                                    showToast('error', err instanceof Error ? err.message : 'Delete failed');
                                  }
                                }}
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

          {catMeta.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs">
              <span>Page {catMeta.page} of {catMeta.totalPages}</span>
              <div className="flex gap-2">
                <button type="button" disabled={catPage <= 1} onClick={() => setCatPage((p) => p - 1)} className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40">Previous</button>
                <button type="button" disabled={catPage >= catMeta.totalPages} onClick={() => setCatPage((p) => p + 1)} className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BRANDS TAB */}
      {tab === 'brands' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: 'Total Brands', value: brandStats.totalBrands, cls: 'text-ink' },
              { label: 'Active', value: brandStats.activeBrands, cls: 'text-emerald-600' },
              { label: 'Inactive', value: brandStats.inactiveBrands, cls: 'text-slate-500' },
              { label: 'With Products', value: brandStats.brandsWithProducts, cls: 'text-brand' },
              { label: 'Without Products', value: brandStats.brandsWithoutProducts, cls: 'text-amber-600' },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
                <p className="text-[11px] font-semibold text-ink-muted uppercase">{c.label}</p>
                <p className={`mt-1 font-brand text-2xl font-bold ${c.cls}`}>{c.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2">
            <div className="relative">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => {
                  setBrandSearch(e.target.value);
                  setBrandPage(1);
                }}
                placeholder="Search brand name or slug..."
                className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-xs"
              />
            </div>

            <select
              value={brandStatus}
              onChange={(e) => {
                setBrandStatus(e.target.value);
                setBrandPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                    <th className="px-4 py-3">Brand</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3">Products</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {brandLoading ? (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-ink-muted">Loading...</td></tr>
                  ) : brands.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-muted">No brands found.</td></tr>
                  ) : (
                    brands.map((b) => (
                      <tr key={b.id} className="hover:bg-brand/5">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {b.logoUrl ? (
                              <img src={b.logoUrl} alt={b.name} className="h-9 w-9 rounded-lg object-contain" />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#94A3B8]">
                                <RiAwardLine className="h-4 w-4" />
                              </div>
                            )}
                            <span className="font-bold text-ink">{b.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-ink-muted">{b.slug}</td>
                        <td className="px-4 py-3 font-semibold">{b.productCount}</td>
                        <td className="px-4 py-3">{b.displayOrder}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            disabled={!canUpdate}
                            onClick={async () => {
                              await brandsApi.updateStatus(b.id, !b.isActive);
                              await loadBrands();
                            }}
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {b.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1">
                            {canUpdate && (
                              <button
                                type="button"
                                onClick={() => openEditBrand(b)}
                                className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                              >
                                <RiEditLine className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!window.confirm(`Delete brand "${b.name}"?`)) return;
                                  try {
                                    await brandsApi.delete(b.id);
                                    showToast('success', 'Brand deleted.');
                                    await loadBrands();
                                  } catch (err) {
                                    showToast('error', err instanceof Error ? err.message : 'Delete failed');
                                  }
                                }}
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

          {brandMeta.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs">
              <span>Page {brandMeta.page} of {brandMeta.totalPages}</span>
              <div className="flex gap-2">
                <button type="button" disabled={brandPage <= 1} onClick={() => setBrandPage((p) => p - 1)} className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40">Previous</button>
                <button type="button" disabled={brandPage >= brandMeta.totalPages} onClick={() => setBrandPage((p) => p + 1)} className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category Right Drawer */}
      {catDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]" onClick={() => setCatDrawerOpen(false)}>
          <form onSubmit={handleSaveCategory} onClick={(e) => e.stopPropagation()} className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-brand text-xl font-bold text-ink">
                {editingCat ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" onClick={() => setCatDrawerOpen(false)} className="cursor-pointer p-1.5">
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
                        <option key={c.id} value={c.id}>{c.name}</option>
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
                  <div className="flex items-center gap-3">
                    {catForm.imageUrl && (
                      <img src={catForm.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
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
                          const res = await categoriesApi.uploadImage(editingCat.id, file);
                          setCatForm((p: any) => ({ ...p, imageUrl: res.data.imageUrl }));
                          await loadCategories();
                        }}
                      />
                    </label>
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
              <button type="button" onClick={() => setCatDrawerOpen(false)} className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white">
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Brand Right Drawer */}
      {brandDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]" onClick={() => setBrandDrawerOpen(false)}>
          <form onSubmit={handleSaveBrand} onClick={(e) => e.stopPropagation()} className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-brand text-xl font-bold text-ink">
                {editingBrand ? 'Edit Brand' : 'Add Brand'}
              </h2>
              <button type="button" onClick={() => setBrandDrawerOpen(false)} className="cursor-pointer p-1.5">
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
                      <img src={brandForm.logoUrl} alt="" className="h-14 w-14 rounded-lg object-contain" />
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
              <button type="button" onClick={() => setBrandDrawerOpen(false)} className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white">
                {saving ? 'Saving...' : 'Save Brand'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
