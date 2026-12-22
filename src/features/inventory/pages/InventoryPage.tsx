import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RiAlertLine,
  RiBarcodeLine,
  RiBox3Line,
  RiCheckLine,
  RiDownload2Line,
  RiEqualizerLine,
  RiErrorWarningLine,
  RiExchangeLine,
  RiInboxArchiveLine,
  RiLockLine,
  RiRefreshLine,
  RiSearchLine,
  RiStackLine,
  RiStore2Line,
} from '@remixicon/react';
import { inventoryApi } from '../api/inventory.api';
import { stockAdjustmentsApi } from '../api/stock-adjustments.api';
import { stockTransfersApi } from '../api/stock-transfers.api';
import { stockMovementsApi } from '../api/stock-movements.api';
import { categoriesApi } from '@/features/categories/api/categories.api';
import { brandsApi } from '@/features/categories/api/brands.api';
import { productsApi } from '@/features/products/api/products.api';
import { StockAdjustmentDrawer } from '../components/StockAdjustmentDrawer';
import { StockTransferDrawer } from '../components/StockTransferDrawer';
import { ReceiveStockDrawer } from '../components/ReceiveStockDrawer';
import { StockDetailsDrawer } from '../components/StockDetailsDrawer';
import { WarehouseDrawer } from '../components/WarehouseDrawer';
import { WarehouseGrid } from '../components/WarehouseGrid';
import { MovementTable } from '../components/MovementTable';
import { TransferTable } from '../components/TransferTable';
import { StockTable } from '../components/StockTable';
import type { InventoryRow, WarehouseRow, VariantOption } from '../types';
import { type ActiveTab } from '../lib/inventory';

import { saveFile } from '@/shared/lib/download';

const TABS: Array<{ key: ActiveTab; label: string }> = [
  { key: 'ALL', label: 'All Inventory' },
  { key: 'AVAILABLE', label: 'Available Stock' },
  { key: 'LOW_STOCK', label: 'Low Stock' },
  { key: 'OUT_OF_STOCK', label: 'Out of Stock' },
  { key: 'RESERVED', label: 'Reserved Stock' },
  { key: 'MOVEMENTS', label: 'Stock Movements' },
  { key: 'TRANSFERS', label: 'Stock Transfers' },
  { key: 'WAREHOUSES', label: 'Warehouses' },
];

const MOVEMENT_TYPES = [
  'STOCK_IN',
  'STOCK_OUT',
  'ADJUSTMENT',
  'TRANSFER_OUT',
  'TRANSFER_IN',
  'ORDER_RESERVED',
  'ORDER_RELEASED',
  'ORDER_FULFILLED',
  'RETURN_RECEIVED',
  'RETURN_RESTOCKED',
  'DAMAGE',
  'STOCK_CORRECTION',
];

export const InventoryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('ALL');
  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [invMeta, setInvMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [invLoading, setInvLoading] = useState(true);

  const [movements, setMovements] = useState<any[]>([]);
  const [movMeta, setMovMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [movLoading, setMovLoading] = useState(false);

  const [transfers, setTransfers] = useState<any[]>([]);
  const [trfMeta, setTrfMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [trfLoading, setTrfLoading] = useState(false);

  const [warehouses, setWarehouses] = useState<WarehouseRow[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [variants, setVariants] = useState<VariantOption[]>([]);

  const [search, setSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const sortBy = 'updatedAt';
  const sortOrder: 'asc' | 'desc' = 'desc';
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // Movement filters
  const [movTypeFilter, setMovTypeFilter] = useState('');
  const [movStartDate, setMovStartDate] = useState('');
  const movEndDate = '';

  // Drawers
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustInitialRow, setAdjustInitialRow] = useState<InventoryRow | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferInitialRow, setTransferInitialRow] = useState<InventoryRow | null>(null);
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [detailRow, setDetailRow] = useState<InventoryRow | null>(null);
  const [warehouseOpen, setWarehouseOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseRow | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [barcodeResult, setBarcodeResult] = useState<any | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadReferenceData = useCallback(async () => {
    try {
      const [whRes, catRes, brRes, prodRes] = await Promise.all([
        inventoryApi.listWarehouses(),
        categoriesApi.list({ limit: 100 }).catch(() => ({ data: [] })),
        brandsApi.list({ limit: 100 }).catch(() => ({ data: [] })),
        productsApi.list({ limit: 100 }).catch(() => ({ data: [] })),
      ]);
      setWarehouses(whRes.data || []);
      setCategories(catRes.data || []);
      setBrands(brRes.data || []);

      const opts: VariantOption[] = [];
      for (const p of prodRes.data || []) {
        for (const v of p.variants || []) {
          opts.push({ id: v.id, sku: v.sku, title: v.title, productName: p.name });
        }
      }
      setVariants(opts);
    } catch {
      // non-fatal
    }
  }, []);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await inventoryApi.stats(warehouseFilter || undefined);
      setStats(res.data || null);
    } catch {
      // handled in main error
    } finally {
      setStatsLoading(false);
    }
  }, [warehouseFilter]);

  const loadInventory = useCallback(async () => {
    setInvLoading(true);
    setError(null);
    try {
      const stockStatus =
        activeTab === 'AVAILABLE' ||
        activeTab === 'LOW_STOCK' ||
        activeTab === 'OUT_OF_STOCK' ||
        activeTab === 'RESERVED'
          ? activeTab
          : undefined;
      const res = await inventoryApi.list({
        page,
        limit,
        search: search.trim() || undefined,
        warehouseId: warehouseFilter || undefined,
        categoryId: categoryFilter || undefined,
        brandId: brandFilter || undefined,
        stockStatus,
        sortBy,
        sortOrder,
      });
      setInventory(res.data || []);
      if (res.meta) setInvMeta(res.meta as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inventory.');
    } finally {
      setInvLoading(false);
    }
  }, [
    activeTab,
    page,
    limit,
    search,
    warehouseFilter,
    categoryFilter,
    brandFilter,
    sortBy,
    sortOrder,
  ]);

  const loadMovements = useCallback(async () => {
    setMovLoading(true);
    setError(null);
    try {
      const res = await stockMovementsApi.list({
        page,
        limit,
        search: search.trim() || undefined,
        warehouseId: warehouseFilter || undefined,
        movementType: movTypeFilter || undefined,
        startDate: movStartDate || undefined,
        endDate: movEndDate || undefined,
      });
      setMovements(res.data || []);
      if (res.meta) setMovMeta(res.meta as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stock movements.');
    } finally {
      setMovLoading(false);
    }
  }, [page, limit, search, warehouseFilter, movTypeFilter, movStartDate, movEndDate]);

  const loadTransfers = useCallback(async () => {
    setTrfLoading(true);
    setError(null);
    try {
      const res = await stockTransfersApi.list({
        page,
        limit,
        search: search.trim() || undefined,
        warehouseId: warehouseFilter || undefined,
      });
      setTransfers(res.data || []);
      if (res.meta) setTrfMeta(res.meta as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stock transfers.');
    } finally {
      setTrfLoading(false);
    }
  }, [page, limit, search, warehouseFilter]);

  useEffect(() => {
    void loadReferenceData();
  }, [loadReferenceData]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (activeTab === 'MOVEMENTS') {
      void loadMovements();
    } else if (activeTab === 'TRANSFERS') {
      void loadTransfers();
    } else if (activeTab === 'WAREHOUSES') {
      void loadReferenceData();
    } else {
      void loadInventory();
    }
  }, [activeTab, loadInventory, loadMovements, loadTransfers, loadReferenceData]);

  const refreshAll = async () => {
    await Promise.all([
      loadStats(),
      loadReferenceData(),
      activeTab === 'MOVEMENTS'
        ? loadMovements()
        : activeTab === 'TRANSFERS'
          ? loadTransfers()
          : loadInventory(),
    ]);
    showToast('Inventory refreshed');
  };

  const handleBarcodeLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;
    setError(null);
    try {
      const res = await inventoryApi.lookupBarcode(code);
      setBarcodeResult(res.data);
      setSearch(res.data?.variant?.sku || code);
      setPage(1);
    } catch (err) {
      setBarcodeResult(null);
      setError(err instanceof Error ? err.message : 'Barcode not found');
    }
  };

  const handleExport = async () => {
    try {
      if (activeTab === 'MOVEMENTS') {
        const csv = await stockMovementsApi.exportCsv({
          search: search.trim() || undefined,
          warehouseId: warehouseFilter || undefined,
          movementType: movTypeFilter || undefined,
          startDate: movStartDate || undefined,
          endDate: movEndDate || undefined,
        });
        saveFile(csv, 'hopkid-stock-movements.csv');
      } else {
        const csv = await inventoryApi.exportCsv({
          search: search.trim() || undefined,
          warehouseId: warehouseFilter || undefined,
          categoryId: categoryFilter || undefined,
          brandId: brandFilter || undefined,
        });
        saveFile(csv, 'hopkid-inventory.csv');
      }
      showToast('CSV exported successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const handleSaveThreshold = async (
    id: string,
    lowStockThreshold: number,
    reorderQuantity: number,
  ) => {
    await inventoryApi.updateThreshold(id, { lowStockThreshold, reorderQuantity });
    await Promise.all([loadInventory(), loadStats()]);
    showToast('Low-stock threshold updated');
  };

  const handleTransferAction = async (id: string, action: 'submit' | 'receive' | 'cancel') => {
    try {
      if (action === 'submit') await stockTransfersApi.submit(id);
      if (action === 'receive') await stockTransfersApi.receive(id);
      if (action === 'cancel') await stockTransfersApi.cancel(id);
      await Promise.all([loadTransfers(), loadStats(), loadInventory()]);
      showToast(`Transfer ${action}ed successfully`);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action} transfer`);
    }
  };

  const handleToggleWarehouse = async (wh: WarehouseRow) => {
    try {
      await inventoryApi.updateWarehouseStatus(wh.id, !wh.isActive);
      await Promise.all([loadReferenceData(), loadStats()]);
      showToast(`Warehouse ${!wh.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update warehouse status');
    }
  };

  const currentMeta =
    activeTab === 'MOVEMENTS' ? movMeta : activeTab === 'TRANSFERS' ? trfMeta : invMeta;

  const statCards = useMemo(
    () => [
      {
        label: 'Total Stock Units',
        value: stats?.totalStockUnits ?? 0,
        icon: RiStackLine,
        tone: 'text-brand bg-mint',
      },
      {
        label: 'Inventory Products',
        value: stats?.totalInventoryProducts ?? 0,
        icon: RiBox3Line,
        tone: 'text-sky-700 bg-sky-50',
      },
      {
        label: 'Low Stock Items',
        value: stats?.lowStockItems ?? 0,
        icon: RiAlertLine,
        tone: 'text-amber-700 bg-amber-50',
      },
      {
        label: 'Out of Stock',
        value: stats?.outOfStockItems ?? 0,
        icon: RiErrorWarningLine,
        tone: 'text-rose-700 bg-rose-50',
      },
      {
        label: 'Reserved Stock',
        value: stats?.reservedStock ?? 0,
        icon: RiLockLine,
        tone: 'text-indigo-700 bg-indigo-50',
      },
      {
        label: 'Available Stock',
        value: stats?.availableStock ?? 0,
        icon: RiCheckLine,
        tone: 'text-emerald-700 bg-emerald-50',
      },
      {
        label: 'Total Warehouses',
        value: stats?.totalWarehouses ?? 0,
        icon: RiStore2Line,
        tone: 'text-slate-700 bg-slate-100',
      },
    ],
    [stats],
  );

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed right-5 top-20 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-lg">
          <RiCheckLine className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            Inventory & Stock Control
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Monitor real-time stock levels, manage warehouse inventory and track stock movements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setAdjustInitialRow(null);
              setAdjustOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2.5 font-bold text-white hover:bg-brand-dark"
          >
            <RiEqualizerLine className="h-4 w-4" />
            <span>Stock Adjustment</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTransferInitialRow(null);
              setTransferOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface"
          >
            <RiExchangeLine className="h-4 w-4 text-brand" />
            <span>Transfer Stock</span>
          </button>
          <button
            type="button"
            onClick={() => setReceiveOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface"
          >
            <RiInboxArchiveLine className="h-4 w-4 text-brand" />
            <span>Receive Stock</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2.5 font-bold text-ink-muted hover:bg-surface"
          >
            <RiDownload2Line className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2.5 font-bold text-ink-muted hover:bg-surface"
          >
            <RiRefreshLine className="h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-line bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2.5 text-xl font-extrabold text-ink">
                {statsLoading ? (
                  <span className="inline-block h-6 w-12 animate-pulse rounded bg-slate-100" />
                ) : (
                  card.value.toLocaleString('en-IN')
                )}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-ink-muted">{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 shadow-2xs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setActiveTab(t.key);
              setPage(1);
            }}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === t.key ? 'bg-brand text-white' : 'text-ink-muted hover:bg-surface'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {barcodeResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand/30 bg-mint px-4 py-3 text-xs">
          <div>
            <span className="font-extrabold text-brand-dark">Barcode Match:</span>{' '}
            <span className="font-bold text-ink">
              {barcodeResult.variant?.product?.name} — {barcodeResult.variant?.title} (
              {barcodeResult.variant?.sku})
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setBarcodeResult(null);
              setBarcodeInput('');
              setSearch('');
            }}
            className="font-bold text-brand-dark underline"
          >
            Clear Lookup
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      {activeTab !== 'WAREHOUSES' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs md:grid-cols-12">
          <div className="relative md:col-span-4">
            <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search product, SKU, barcode, variant..."
              className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
            />
          </div>

          <form onSubmit={handleBarcodeLookup} className="flex gap-1.5 md:col-span-3">
            <div className="relative flex-1">
              <RiBarcodeLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand" />
              <input
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Scan / enter barcode"
                className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-ink px-3 py-2 text-xs font-bold text-white hover:bg-black"
            >
              Lookup
            </button>
          </form>

          <div className="md:col-span-2">
            <select
              value={warehouseFilter}
              onChange={(e) => {
                setWarehouseFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
            >
              <option value="">All Warehouses</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          {activeTab === 'MOVEMENTS' ? (
            <div className="md:col-span-3 grid grid-cols-2 gap-2">
              <select
                value={movTypeFilter}
                onChange={(e) => {
                  setMovTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-line bg-surface px-2.5 py-2.5 text-xs font-medium"
              >
                <option value="">All Movement Types</option>
                {MOVEMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={movStartDate}
                onChange={(e) => {
                  setMovStartDate(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-line bg-surface px-2.5 py-2 text-xs font-medium"
              />
            </div>
          ) : (
            <div className="md:col-span-3 grid grid-cols-2 gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-line bg-surface px-2.5 py-2.5 text-xs font-medium"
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
                className="rounded-xl border border-line bg-surface px-2.5 py-2.5 text-xs font-medium"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT */}
      {activeTab === 'WAREHOUSES' ? (
        <WarehouseGrid
          setEditingWarehouse={setEditingWarehouse}
          setWarehouseOpen={setWarehouseOpen}
          warehouses={warehouses}
          setWarehouseFilter={setWarehouseFilter}
          setActiveTab={setActiveTab}
          setPage={setPage}
          handleToggleWarehouse={handleToggleWarehouse}
        />
      ) : activeTab === 'MOVEMENTS' ? (
        <MovementTable movLoading={movLoading} movements={movements} />
      ) : activeTab === 'TRANSFERS' ? (
        <TransferTable
          trfLoading={trfLoading}
          transfers={transfers}
          handleTransferAction={handleTransferAction}
        />
      ) : (
        <StockTable
          invLoading={invLoading}
          inventory={inventory}
          setDetailRow={setDetailRow}
          setAdjustInitialRow={setAdjustInitialRow}
          setAdjustOpen={setAdjustOpen}
          setTransferInitialRow={setTransferInitialRow}
          setTransferOpen={setTransferOpen}
          setSearch={setSearch}
          setActiveTab={setActiveTab}
          setPage={setPage}
        />
      )}

      {/* Server-side Pagination */}
      {activeTab !== 'WAREHOUSES' && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs shadow-2xs sm:flex-row">
          <div className="text-ink-muted">
            Showing page <span className="font-bold text-ink">{currentMeta.page}</span> of{' '}
            <span className="font-bold text-ink">{currentMeta.totalPages || 1}</span> (
            {currentMeta.total} records)
          </div>
          <div className="flex items-center gap-2">
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-line bg-surface px-2 py-1.5 font-bold"
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-line px-3 py-1.5 font-bold disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= (currentMeta.totalPages || 1)}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-line px-3 py-1.5 font-bold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Drawers */}
      <StockAdjustmentDrawer
        open={adjustOpen}
        initialRow={adjustInitialRow}
        warehouses={warehouses}
        variants={variants}
        inventoryRows={inventory}
        onClose={() => setAdjustOpen(false)}
        onSubmit={async (payload) => {
          await stockAdjustmentsApi.create(payload);
          await Promise.all([loadStats(), loadInventory()]);
          showToast('Stock adjusted successfully');
        }}
      />

      <StockTransferDrawer
        open={transferOpen}
        initialRow={transferInitialRow}
        warehouses={warehouses}
        variants={variants}
        inventoryRows={inventory}
        onClose={() => setTransferOpen(false)}
        onSubmit={async (payload) => {
          await stockTransfersApi.create(payload);
          await Promise.all([loadStats(), loadInventory(), loadTransfers()]);
          showToast('Stock transfer saved');
        }}
      />

      <ReceiveStockDrawer
        open={receiveOpen}
        warehouses={warehouses}
        variants={variants}
        onClose={() => setReceiveOpen(false)}
        onSubmit={async (payload) => {
          await inventoryApi.receiveStock(payload);
          await Promise.all([loadStats(), loadInventory()]);
          showToast('Stock receipt recorded');
        }}
      />

      <StockDetailsDrawer
        row={detailRow}
        onClose={() => setDetailRow(null)}
        onSaveThreshold={handleSaveThreshold}
      />

      <WarehouseDrawer
        open={warehouseOpen}
        editing={editingWarehouse}
        onClose={() => setWarehouseOpen(false)}
        onSubmit={async (payload, id) => {
          if (id) {
            await inventoryApi.updateWarehouse(id, payload);
            showToast('Warehouse updated');
          } else {
            await inventoryApi.createWarehouse(payload);
            showToast('Warehouse created');
          }
          await Promise.all([loadReferenceData(), loadStats()]);
        }}
      />
    </div>
  );
};
