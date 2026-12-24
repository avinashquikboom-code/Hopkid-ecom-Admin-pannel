import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  RiAddLine,
  RiSearchLine,
  RiRefreshLine,
  RiDownload2Line,
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
} from '@remixicon/react';
import { productsApi } from '../api/products.api';
import { categoriesApi } from '@/features/categories/api/categories.api';
import { brandsApi } from '@/features/categories/api/brands.api';
import { saveFile } from '@/shared/lib/download';
import { useAdminAuth } from '@/features/auth/context/AuthContext';
import { type GalleryImageItem } from '../components/ProductImageGallery';
import { ProductTable } from '../components/ProductTable';
import { ProductEditorDrawer } from '../components/ProductEditorDrawer';

type CatalogView = 'ALL' | 'ACTIVE' | 'DRAFT' | 'ARCHIVED' | 'OUT_OF_STOCK' | 'LOW_STOCK';

export const ProductsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { hasPermission } = useAdminAuth();

  const canCreate = hasPermission('products.create');
  const canUpdate = hasPermission('products.update');
  const canDelete = hasPermission('products.delete');

  const [products, setProducts] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    draftProducts: 0,
    outOfStock: 0,
    lowStock: 0,
    archivedProducts: 0,
  });
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [sizes, setSizes] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);

  const [view, setView] = useState<CatalogView>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'name' | 'basePrice'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<10 | 20 | 50 | 100>(20);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Editor Drawer
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryImageItem[]>([]);
  const [detailProduct, setDetailProduct] = useState<any | null>(null);

  const [form, setForm] = useState<any>({
    name: '',
    slug: '',
    skuPrefix: '',
    shortDescription: '',
    description: '',
    productType: 'PHYSICAL',
    categoryId: '',
    brandId: '',
    basePrice: '499',
    mrp: '699',
    costPrice: '250',
    taxRate: '5',
    discount: '0',
    discountType: 'NONE',
    status: 'ACTIVE',
    trackInventory: true,
    allowBackorders: false,
    websiteVisible: true,
    appVisible: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    seoTitle: '',
    seoDescription: '',
    tagsText: '',
    images: [] as string[],
    productImages: [] as any[],
    variants: [
      {
        sku: `HK-${Date.now().toString().slice(-6)}`,
        size: 'S',
        color: 'Mint',
        sellingPrice: '499',
        mrp: '699',
        stock: '10',
        barcode: '',
      },
    ],
  });

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadMetaOptions = useCallback(async () => {
    const [cRes, bRes, sRes, colRes] = await Promise.allSettled([
      categoriesApi.options(),
      brandsApi.options(),
      productsApi.listSizes(true),
      productsApi.listColors(true),
    ]);
    if (cRes.status === 'fulfilled') setCategories(cRes.value.data || []);
    if (bRes.status === 'fulfilled') setBrands(bRes.value.data || []);
    if (sRes.status === 'fulfilled') setSizes((sRes.value.data || []).filter((s: any) => s.isActive !== false));
    if (colRes.status === 'fulfilled') setColors((colRes.value.data || []).filter((c: any) => c.isActive !== false));
  }, []);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const statusParam =
        view === 'ACTIVE' || view === 'DRAFT' || view === 'ARCHIVED' ? view : undefined;
      const stockStatusParam = view === 'OUT_OF_STOCK' || view === 'LOW_STOCK' ? view : undefined;

      const [listRes, statsRes] = await Promise.all([
        productsApi.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          categoryId: categoryFilter || undefined,
          brandId: brandFilter || undefined,
          status: statusParam,
          stockStatus: stockStatusParam,
          sortBy,
          sortOrder,
        }),
        productsApi.stats(),
      ]);

      setProducts(listRes.data || []);
      if (listRes.meta) setMeta(listRes.meta);
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, categoryFilter, brandFilter, view, sortBy, sortOrder]);

  useEffect(() => {
    void loadMetaOptions();
  }, [loadMetaOptions]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const openCreateEditor = useCallback(() => {
    setEditingId(null);
    setForm({
      name: '',
      websiteDisplayName: '',
      slug: '',
      patternCode: '',
      sku: '',
      itemCode: '',
      skuPrefix: '',
      hsnCode: '',
      taxType: 'Exclusive',
      gstTaxType: 'GST',
      alertStock: '5',
      shortDescription: '',
      description: '',
      productType: 'PHYSICAL',
      categoryId: categories[0]?.id || '',
      brandId: brands[0]?.id || '',
      basePrice: '499',
      mrp: '699',
      costPrice: '250',
      taxRate: '5',
      discount: '0',
      discountType: 'NONE',
      status: 'ACTIVE',
      trackInventory: true,
      allowBackorders: false,
      websiteVisible: true,
      appVisible: true,
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      seoTitle: '',
      seoDescription: '',
      tagsText: '',
      images: [],
      productImages: [],
      variants: [
        {
          sku: '',
          size: sizes[0]?.label || sizes[0]?.name || 'Free',
          color: colors[0]?.label || colors[0]?.name || 'Default',
          sellingPrice: '499',
          mrp: '699',
          stock: '10',
          barcode: '',
        },
      ],
    });
    setGalleryItems([]);
    setEditorOpen(true);
    void productsApi
      .nextCodes()
      .then((res) => {
        const c = res?.data;
        if (!c) return;
        setForm((prev: any) => ({
          ...prev,
          patternCode: c.patternCode || '',
          sku: c.productCode || c.sku || '',
          itemCode: c.itemCode || '',
        }));
      })
      .catch(() => {
        // Backend will still allocate canonical codes on save
      });
  }, [categories, brands, sizes, colors]);

  useEffect(() => {
    if (location.pathname === '/products/new') {
      openCreateEditor();
    }
  }, [location.pathname, openCreateEditor]);

  const openEditEditor = async (id: string) => {
    try {
      const res = await productsApi.get(id);
      const p = res.data;
      setEditingId(p.id);
      setForm({
        name: p.name || '',
        websiteDisplayName: p.websiteDisplayName || '',
        slug: p.slug || '',
        patternCode: p.patternCode || '',
        sku: p.sku || '',
        itemCode: p.itemCode || '',
        skuPrefix: p.skuPrefix || '',
        hsnCode: p.hsnCode || '',
        taxType: p.taxType || 'Exclusive',
        gstTaxType: p.gstTaxType || 'GST',
        alertStock: String(p.alertStock ?? 5),
        shortDescription: p.shortDescription || '',
        description: p.description || '',
        productType: p.productType || 'PHYSICAL',
        categoryId: p.categoryId || '',
        brandId: p.brandId || '',
        basePrice: String(p.basePrice ?? 0),
        mrp: String(p.mrp ?? 0),
        costPrice: String(p.costPrice ?? 0),
        taxRate: String(p.taxRate ?? 0),
        discount: String(p.discount ?? 0),
        discountType: p.discountType || 'NONE',
        status: p.status || 'ACTIVE',
        trackInventory: p.trackInventory ?? true,
        allowBackorders: p.allowBackorders ?? false,
        websiteVisible: p.websiteVisible ?? true,
        appVisible: p.appVisible ?? true,
        isFeatured: Boolean(p.isFeatured),
        isBestSeller: Boolean(p.isBestSeller),
        isNewArrival: Boolean(p.isNewArrival),
        seoTitle: p.seoTitle || '',
        seoDescription: p.seoDescription || '',
        tagsText: Array.isArray(p.tags) ? p.tags.join(', ') : '',
        images: Array.isArray(p.images) ? p.images : [],
        productImages: p.productImages || [],
        variants: (p.variants || []).map((v: any) => ({
          id: v.id,
          sku: v.sku,
          size: v.size || '',
          color: v.color || '',
          sellingPrice: String(v.sellingPrice ?? 0),
          mrp: String(v.mrp ?? 0),
          stock: String(
            (v.inventory || []).reduce(
              (s: number, inv: any) => s + Number(inv.quantityOnHand || 0),
              0,
            ),
          ),
          barcode: v.barcodes?.[0]?.code || '',
        })),
      });
      setGalleryItems(
        (p.productImages || []).map((img: any) => ({
          localId: img.id,
          id: img.id,
          url: img.url,
          fileName: img.fileName || 'product-image',
          isPrimary: Boolean(img.isPrimary),
          status: 'uploaded' as const,
        })),
      );
      setEditorOpen(true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load product');
    }
  };

  const closeEditor = () => {
    setEditorOpen(false);
    if (location.pathname === '/products/new') navigate('/products');
  };

  const handleSaveProduct = async (targetStatus?: string) => {
    if (saving) return;
    if (!form.name.trim()) {
      showToast('error', 'Product Name is required.');
      return;
    }
    if (Number(form.basePrice) < 0 || Number(form.mrp) < 0) {
      showToast('error', 'Prices cannot be negative.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        websiteDisplayName: form.websiteDisplayName?.trim() || null,
        slug: form.slug.trim() || undefined,
        skuPrefix: form.skuPrefix.trim() || null,
        hsnCode: form.hsnCode?.trim() || null,
        taxType: form.taxType || 'Exclusive',
        gstTaxType: form.gstTaxType || 'GST',
        alertStock: Math.max(0, Number(form.alertStock ?? 5)),
        shortDescription: form.shortDescription.trim() || null,
        description: form.description.trim() || null,
        productType: form.productType,
        categoryId: form.categoryId || null,
        brandId: form.brandId || null,
        basePrice: Number(form.basePrice),
        mrp: Number(form.mrp),
        costPrice: Number(form.costPrice || 0),
        taxRate: Number(form.taxRate || 0),
        discount: Number(form.discount || 0),
        discountType: form.discountType,
        status: targetStatus || form.status,
        trackInventory: Boolean(form.trackInventory),
        allowBackorders: Boolean(form.allowBackorders),
        websiteVisible: Boolean(form.websiteVisible),
        appVisible: Boolean(form.appVisible),
        isFeatured: Boolean(form.isFeatured),
        isBestSeller: Boolean(form.isBestSeller),
        isNewArrival: Boolean(form.isNewArrival),
        seoTitle: form.seoTitle.trim() || null,
        seoDescription: form.seoDescription.trim() || null,
        tags: form.tagsText
          .split(',')
          .map((s: string) => s.trim())
          .filter(Boolean),
        images: form.images,
      };

      let productId = editingId;
      if (productId) {
        await productsApi.update(productId, payload);
      } else {
        const createdRes = await productsApi.create({
          ...payload,
          variants: form.variants.map((v: any) => ({
            sku: v.sku.trim(),
            size: v.size || null,
            color: v.color || null,
            sellingPrice: Number(v.sellingPrice || payload.basePrice),
            mrp: Number(v.mrp || payload.mrp),
            stock: Number(v.stock || 0),
            barcode: v.barcode?.trim() || undefined,
          })),
        });
        productId = createdRes.data.id;
        setEditingId(productId);
      }

      // Upload any queued or failed local images in order
      let hasUploadError = false;
      for (const item of galleryItems) {
        if ((item.status === 'queued' || item.status === 'error') && item.file && productId) {
          setGalleryItems((prev) =>
            prev.map((g) => (g.localId === item.localId ? { ...g, status: 'uploading' } : g)),
          );
          try {
            const upRes = await productsApi.uploadImage(productId, item.file, item.isPrimary);
            setGalleryItems((prev) =>
              prev.map((g) =>
                g.localId === item.localId
                  ? { ...g, id: upRes.data.id, url: upRes.data.url, status: 'uploaded' }
                  : g,
              ),
            );
          } catch (err) {
            hasUploadError = true;
            setGalleryItems((prev) =>
              prev.map((g) =>
                g.localId === item.localId
                  ? {
                      ...g,
                      status: 'error',
                      errorMessage: err instanceof Error ? err.message : 'Upload failed',
                    }
                  : g,
              ),
            );
          }
        }
      }

      if (hasUploadError) {
        showToast(
          'error',
          'Product saved, but some images failed to upload. Retry or remove failed images.',
        );
        await loadCatalog();
        return;
      }

      showToast('success', editingId ? 'Product updated.' : 'Product created.');
      closeEditor();
      await loadCatalog();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleGalleryAddFiles = async (files: File[]) => {
    const newItems: GalleryImageItem[] = files.map((file, idx) => ({
      localId: `${Date.now()}-${idx}-${file.name}`,
      url: URL.createObjectURL(file),
      file,
      fileName: file.name,
      isPrimary: galleryItems.length === 0 && idx === 0,
      status: editingId ? 'uploading' : 'queued',
    }));

    setGalleryItems((prev) => [...prev, ...newItems]);

    if (editingId) {
      for (const item of newItems) {
        if (!item.file) continue;
        try {
          const res = await productsApi.uploadImage(editingId, item.file, item.isPrimary);
          setGalleryItems((prev) =>
            prev.map((g) =>
              g.localId === item.localId
                ? { ...g, id: res.data.id, url: res.data.url, status: 'uploaded' }
                : g,
            ),
          );
        } catch (err) {
          setGalleryItems((prev) =>
            prev.map((g) =>
              g.localId === item.localId
                ? {
                    ...g,
                    status: 'error',
                    errorMessage: err instanceof Error ? err.message : 'Failed',
                  }
                : g,
            ),
          );
        }
      }
    }
  };

  const handleGalleryRemove = async (item: GalleryImageItem) => {
    if (editingId && item.id) {
      try {
        await productsApi.deleteImage(editingId, item.id);
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to delete image');
        return;
      }
    }
    setGalleryItems((prev) => {
      const next = prev.filter((g) => g.localId !== item.localId);
      if (item.isPrimary && next.length > 0) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return next;
    });
  };

  const handleGallerySetPrimary = async (item: GalleryImageItem) => {
    if (editingId && item.id) {
      try {
        await productsApi.setPrimaryImage(editingId, item.id);
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to set primary image');
        return;
      }
    }
    setGalleryItems((prev) => prev.map((g) => ({ ...g, isPrimary: g.localId === item.localId })));
  };

  const handleGalleryMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= galleryItems.length) return;
    const next = [...galleryItems];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setGalleryItems(next);

    if (editingId && next.every((i) => i.id)) {
      try {
        await productsApi.reorderImages(
          editingId,
          next.map((i) => i.id as string),
        );
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to reorder images');
      }
    }
  };

  const handleGalleryReplace = async (item: GalleryImageItem, file: File) => {
    if (!editingId || !item.id) return;
    setGalleryItems((prev) =>
      prev.map((g) => (g.localId === item.localId ? { ...g, status: 'uploading' } : g)),
    );
    try {
      const res = await productsApi.replaceImage(editingId, item.id, file);
      setGalleryItems((prev) =>
        prev.map((g) =>
          g.localId === item.localId
            ? { ...g, url: res.data.url, fileName: file.name, status: 'uploaded' }
            : g,
        ),
      );
    } catch (err) {
      setGalleryItems((prev) =>
        prev.map((g) =>
          g.localId === item.localId
            ? {
                ...g,
                status: 'error',
                errorMessage: err instanceof Error ? err.message : 'Replace failed',
              }
            : g,
        ),
      );
    }
  };

  const handleGalleryRetry = async (item: GalleryImageItem) => {
    if (!editingId || !item.file) return;
    setGalleryItems((prev) =>
      prev.map((g) => (g.localId === item.localId ? { ...g, status: 'uploading' } : g)),
    );
    try {
      const res = await productsApi.uploadImage(editingId, item.file, item.isPrimary);
      setGalleryItems((prev) =>
        prev.map((g) =>
          g.localId === item.localId
            ? { ...g, id: res.data.id, url: res.data.url, status: 'uploaded' }
            : g,
        ),
      );
    } catch (err) {
      setGalleryItems((prev) =>
        prev.map((g) =>
          g.localId === item.localId
            ? {
                ...g,
                status: 'error',
                errorMessage: err instanceof Error ? err.message : 'Retry failed',
              }
            : g,
        ),
      );
    }
  };

  const openDetail = async (id: string) => {
    try {
      const res = await productsApi.get(id);
      setDetailProduct(res.data);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load the product');
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await productsApi.duplicate(id);
      showToast('success', 'Product duplicated as Draft.');
      await loadCatalog();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to duplicate');
    }
  };

  const handleArchive = async (p: any) => {
    if (!window.confirm(`Archive product "${p.name}"?`)) return;
    try {
      await productsApi.archive(p.id);
      showToast('success', `"${p.name}" archived.`);
      await loadCatalog();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to archive');
    }
  };

  const handleBulkArchive = async () => {
    const ids = Object.keys(selectedIds).filter((k) => selectedIds[k]);
    if (!ids.length) return;
    if (!window.confirm(`Archive ${ids.length} selected product(s)?`)) return;
    try {
      await productsApi.bulkArchive(ids);
      setSelectedIds({});
      showToast('success', `Archived ${ids.length} product(s).`);
      await loadCatalog();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Bulk archive failed');
    }
  };

  const handleExportCsv = async () => {
    try {
      const blob = await productsApi.exportCsv({ search: debouncedSearch || undefined });
      saveFile(blob, `hopkid-products-${new Date().toISOString().slice(0, 10)}.csv`);
    } catch {
      showToast('error', 'Failed to export CSV');
    }
  };

  const selectedCount = Object.values(selectedIds).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">Products Catalog</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Manage products, variants, pricing and storefront visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadCatalog()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-surface"
          >
            <RiRefreshLine className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface"
          >
            <RiDownload2Line className="h-4 w-4" />
            Export
          </button>
          {canCreate && (
            <button
              type="button"
              onClick={openCreateEditor}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              <RiAddLine className="h-4 w-4" />
              Add Product
            </button>
          )}
        </div>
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

      {/* 6 Statistics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Total Products', value: stats.totalProducts, cls: 'text-ink' },
          { label: 'Active', value: stats.activeProducts, cls: 'text-emerald-600' },
          { label: 'Draft', value: stats.draftProducts, cls: 'text-amber-600' },
          { label: 'Out of Stock', value: stats.outOfStock, cls: 'text-rose-600' },
          { label: 'Low Stock', value: stats.lowStock, cls: 'text-orange-600' },
          { label: 'Archived', value: stats.archivedProducts, cls: 'text-slate-500' },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-semibold text-ink-muted uppercase">{c.label}</p>
            <p className={`mt-1 font-brand text-2xl font-bold ${c.cls}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* View Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ALL' as const, label: 'All Products' },
          { id: 'ACTIVE' as const, label: 'Active' },
          { id: 'DRAFT' as const, label: 'Draft' },
          { id: 'OUT_OF_STOCK' as const, label: 'Out of Stock' },
          { id: 'LOW_STOCK' as const, label: 'Low Stock' },
          { id: 'ARCHIVED' as const, label: 'Archived' },
        ].map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => {
              setView(v.id);
              setPage(1);
            }}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              view === v.id
                ? 'bg-brand text-white'
                : 'border border-line bg-white text-ink-muted hover:bg-surface'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product name, SKU, barcode..."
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
          value={brandFilter}
          onChange={(e) => {
            setBrandFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(e) => {
            const [f, o] = e.target.value.split(':');
            setSortBy(f as any);
            setSortOrder(o as any);
          }}
          className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
        >
          <option value="createdAt:desc">Newest First</option>
          <option value="name:asc">Name (A-Z)</option>
          <option value="basePrice:asc">Price (Low to High)</option>
          <option value="basePrice:desc">Price (High to Low)</option>
        </select>
      </div>

      {selectedCount > 0 && canDelete && (
        <div className="flex items-center justify-between rounded-xl border border-brand/30 bg-brand/10 px-4 py-2.5 text-xs">
          <span className="font-bold text-brand">{selectedCount} selected</span>
          <button
            type="button"
            onClick={() => void handleBulkArchive()}
            className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1 font-semibold text-white"
          >
            Archive Selected
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Desktop Table */}
      <ProductTable
        products={products}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        loading={loading}
        openDetail={openDetail}
        canUpdate={canUpdate}
        openEditEditor={openEditEditor}
        canCreate={canCreate}
        handleDuplicate={handleDuplicate}
        canDelete={canDelete}
        handleArchive={handleArchive}
      />

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {products.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-ink">{p.name}</p>
                <p className="font-mono text-[11px] text-ink-muted">{p.primarySku}</p>
              </div>
              <span className="font-bold text-brand">₹{p.basePrice}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-ink-muted">
              <span>Stock: {p.totalStock}</span>
              <span>{p.status}</span>
            </div>
            <div className="mt-3 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => void openEditEditor(p.id)}
                className="font-bold text-brand"
              >
                Edit →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs sm:flex-row">
        <div className="flex items-center gap-3">
          <span>
            Page {meta.page} of {meta.totalPages} ({meta.total} products)
          </span>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value) as 10 | 20 | 50 | 100);
              setPage(1);
            }}
            className="rounded-lg border border-line px-2 py-1"
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        </div>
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

      {/* Right-Side Product Editor Drawer */}
      {editorOpen && (
        <ProductEditorDrawer
          editingId={editingId}
          onClose={closeEditor}
          form={form}
          setForm={setForm}
          categories={categories}
          brands={brands}
          galleryItems={galleryItems}
          handleGalleryAddFiles={handleGalleryAddFiles}
          handleGalleryRemove={handleGalleryRemove}
          handleGallerySetPrimary={handleGallerySetPrimary}
          handleGalleryMove={handleGalleryMove}
          handleGalleryReplace={handleGalleryReplace}
          handleGalleryRetry={handleGalleryRetry}
          saving={saving}
          sizes={sizes}
          colors={colors}
          onRefreshAttributes={() => void loadMetaOptions()}
          handleSaveProduct={handleSaveProduct}
        />
      )}

      {/* Detail Drawer */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
          onClick={() => setDetailProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-brand text-xl font-bold text-ink">{detailProduct.name}</h2>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="cursor-pointer p-1.5"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface p-4">
                <div>
                  <span className="text-ink-muted">Status</span>
                  <p className="font-bold">{detailProduct.status}</p>
                </div>
                <div>
                  <span className="text-ink-muted">Price / MRP</span>
                  <p className="font-bold">
                    ₹{detailProduct.basePrice} / ₹{detailProduct.mrp}
                  </p>
                </div>
                <div>
                  <span className="text-ink-muted">Category</span>
                  <p className="font-semibold">{detailProduct.category?.name || '—'}</p>
                </div>
                <div>
                  <span className="text-ink-muted">Brand</span>
                  <p className="font-semibold">{detailProduct.brand?.name || '—'}</p>
                </div>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-ink-muted uppercase">
                  Variants ({(detailProduct.variants || []).length})
                </h3>
                <div className="space-y-2">
                  {(detailProduct.variants || []).map((v: any) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-xl border border-line p-3"
                    >
                      <div>
                        <p className="font-mono font-bold text-ink">{v.sku}</p>
                        <p className="text-ink-muted">
                          {v.size} · {v.color}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₹{v.sellingPrice}</p>
                        <p className="text-ink-muted">
                          Stock:{' '}
                          {(v.inventory || []).reduce(
                            (s: number, i: any) => s + i.quantityOnHand,
                            0,
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
