import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  RiArrowDownLine,
  RiArrowUpLine,
  RiCheckLine,
  RiDownload2Line,
  RiErrorWarningLine,
  RiFilePdfLine,
  RiMoneyRupeeCircleLine,
  RiRefreshLine,
  RiShoppingBag3Line,
} from '@remixicon/react';
import { salesReportsApi } from '../api/sales-reports.api';
import { categoriesApi } from '@/features/categories/api/categories.api';
import { brandsApi } from '@/features/categories/api/brands.api';
import { inventoryApi } from '@/features/inventory/api/inventory.api';
import { saveFile } from '@/shared/lib/download';
import { REPORT_DATE_PRESETS, resolveReportRange } from '@/shared/lib/dateRange';
import { SalesBreakdown } from '../components/SalesBreakdown';
import { ProductSalesTable } from '../components/ProductSalesTable';
import { TransactionsTable } from '../components/TransactionsTable';

export const SalesReportPage: React.FC = () => {
  const initialRange = resolveReportRange('LAST_30_DAYS');
  const [preset, setPreset] = useState('LAST_30_DAYS');
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const [channel, setChannel] = useState('ALL');
  const [orderStatus, setOrderStatus] = useState('ALL');
  const [paymentStatus, setPaymentStatus] = useState('ALL');
  const [paymentMethod, setPaymentMethod] = useState('ALL');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');

  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [chartMetric, setChartMetric] = useState<'revenue' | 'orders' | 'unitsSold'>('revenue');

  const [overview, setOverview] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [categoriesData, setCategoriesData] = useState<any[]>([]);
  const [paymentsData, setPaymentsData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);

  const [products, setProducts] = useState<any[]>([]);
  const [prodMeta, setProdMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [prodSearch, setProdSearch] = useState('');
  const [prodPage, setProdPage] = useState(1);

  const [txns, setTxns] = useState<any[]>([]);
  const [txnMeta, setTxnMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [txnSearch, setTxnSearch] = useState('');
  const [txnPage, setTxnPage] = useState(1);

  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const baseParams = useMemo(
    () => ({
      startDate,
      endDate,
      channel: channel === 'ALL' ? undefined : channel,
      orderStatus: orderStatus === 'ALL' ? undefined : orderStatus,
      paymentStatus: paymentStatus === 'ALL' ? undefined : paymentStatus,
      paymentMethod: paymentMethod === 'ALL' ? undefined : paymentMethod,
      categoryId: categoryId || undefined,
      brandId: brandId || undefined,
      warehouseId: warehouseId || undefined,
    }),
    [
      startDate,
      endDate,
      channel,
      orderStatus,
      paymentStatus,
      paymentMethod,
      categoryId,
      brandId,
      warehouseId,
    ],
  );

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, tr, ch, cat, pay, st] = await Promise.all([
        salesReportsApi.overview(baseParams),
        salesReportsApi.trends({ ...baseParams, granularity }),
        salesReportsApi.channels(baseParams),
        salesReportsApi.categories(baseParams),
        salesReportsApi.payments(baseParams),
        salesReportsApi.orderStatus(baseParams),
      ]);
      setOverview(ov.data);
      setTrends(tr.data || []);
      setChannels(ch.data || []);
      setCategoriesData(cat.data || []);
      setPaymentsData(pay.data || []);
      setStatusData(st.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sales report.');
    } finally {
      setLoading(false);
    }
  }, [baseParams, granularity]);

  const loadProducts = useCallback(async () => {
    try {
      const res = await salesReportsApi.products({
        ...baseParams,
        page: prodPage,
        limit: 10,
        search: prodSearch.trim() || undefined,
      });
      setProducts(res.data || []);
      if (res.meta) setProdMeta(res.meta as any);
    } catch {
      // handled
    }
  }, [baseParams, prodPage, prodSearch]);

  const loadTxns = useCallback(async () => {
    try {
      const res = await salesReportsApi.transactions({
        ...baseParams,
        page: txnPage,
        limit: 10,
        search: txnSearch.trim() || undefined,
      });
      setTxns(res.data || []);
      if (res.meta) setTxnMeta(res.meta as any);
    } catch {
      // handled
    }
  }, [baseParams, txnPage, txnSearch]);

  useEffect(() => {
    Promise.all([
      categoriesApi.list({ limit: 100 }).catch(() => ({ data: [] })),
      brandsApi.list({ limit: 100 }).catch(() => ({ data: [] })),
      inventoryApi.listWarehouses().catch(() => ({ data: [] })),
    ]).then(([c, b, w]) => {
      setCategories(c.data || []);
      setBrands(b.data || []);
      setWarehouses(w.data || []);
    });
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    void loadTxns();
  }, [loadTxns]);

  const handlePresetChange = (key: string) => {
    setPreset(key);
    if (key !== 'CUSTOM') {
      const r = resolveReportRange(key);
      setStartDate(r.startDate);
      setEndDate(r.endDate);
    }
  };

  const resetFilters = () => {
    const r = resolveReportRange('LAST_30_DAYS');
    setPreset('LAST_30_DAYS');
    setStartDate(r.startDate);
    setEndDate(r.endDate);
    setChannel('ALL');
    setOrderStatus('ALL');
    setPaymentStatus('ALL');
    setPaymentMethod('ALL');
    setCategoryId('');
    setBrandId('');
    setWarehouseId('');
    setProdPage(1);
    setTxnPage(1);
  };

  const handleExportCsv = async () => {
    try {
      const csv = await salesReportsApi.exportCsv(baseParams);
      saveFile(csv, `hopkid-sales-report-${startDate}-to-${endDate}.csv`);
      showToast('Sales report CSV exported');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const m = overview?.metrics || {};
  const ch = overview?.changes || {};

  const kpiCards = [
    {
      label: 'Gross Sales',
      val: `₹${Number(m.grossSales || 0).toLocaleString('en-IN')}`,
      delta: ch.grossSales ?? 0,
    },
    {
      label: 'Total Discounts',
      val: `₹${Number(m.totalDiscounts || 0).toLocaleString('en-IN')}`,
      delta: ch.totalDiscounts ?? 0,
    },
    {
      label: 'Total Refunds',
      val: `₹${Number(m.totalRefunds || 0).toLocaleString('en-IN')}`,
      delta: ch.totalRefunds ?? 0,
    },
    {
      label: 'Net Sales',
      val: `₹${Number(m.netSales || 0).toLocaleString('en-IN')}`,
      delta: ch.netSales ?? 0,
    },
    {
      label: 'Total Orders',
      val: Number(m.totalOrders || 0).toLocaleString('en-IN'),
      delta: ch.totalOrders ?? 0,
    },
    {
      label: 'Avg Order Value',
      val: `₹${Number(m.averageOrderValue || 0).toLocaleString('en-IN')}`,
      delta: ch.averageOrderValue ?? 0,
    },
    {
      label: 'Items Sold',
      val: Number(m.itemsSold || 0).toLocaleString('en-IN'),
      delta: ch.itemsSold ?? 0,
    },
    {
      label: 'Tax Collected',
      val: `₹${Number(m.taxCollected || 0).toLocaleString('en-IN')}`,
      delta: ch.taxCollected ?? 0,
    },
  ];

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
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Sales Reports</h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Monitor revenue, orders, sales performance and business growth across all sales
            channels.
          </p>
          {overview?.lastUpdatedAt && (
            <p className="mt-1 text-[11px] text-[#8A8A8A]">
              Last updated: {new Date(overview.lastUpdatedAt).toLocaleString('en-IN')}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface"
          >
            <RiDownload2Line className="h-4 w-4 text-brand" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface"
          >
            <RiFilePdfLine className="h-4 w-4 text-rose-600" />
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            onClick={() => {
              void loadAnalytics();
              void loadProducts();
              void loadTxns();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark"
          >
            <RiRefreshLine className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Global Filters */}
      <div className="space-y-3 rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs">
        <div className="flex flex-wrap gap-1.5">
          {REPORT_DATE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => handlePresetChange(p.key)}
              className={`rounded-xl px-3 py-1.5 font-bold ${
                preset === p.key ? 'bg-brand text-white' : 'bg-surface text-ink-muted hover:bg-mint'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setPreset('CUSTOM');
              setStartDate(e.target.value);
            }}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setPreset('CUSTOM');
              setEndDate(e.target.value);
            }}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          />
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="ALL">All Channels</option>
            <option value="ECOM_WEB">Website</option>
            <option value="ECOM_APP">Flutter App</option>
            <option value="POS">POS</option>
          </select>
          <select
            value={orderStatus}
            onChange={(e) => setOrderStatus(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="ALL">All Order Statuses</option>
            {[
              'PENDING',
              'CONFIRMED',
              'PROCESSING',
              'SHIPPED',
              'DELIVERED',
              'CANCELLED',
              'RETURNED',
              'REFUNDED',
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="ALL">All Payment Statuses</option>
            {['PENDING', 'PAID', 'FAILED', 'REFUNDED'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <div className="flex gap-1.5">
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="flex-1 rounded-xl border border-line bg-surface px-2.5 py-2 font-medium"
            >
              <option value="">All Warehouses</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl border border-line px-3 py-2 font-bold text-ink-muted hover:bg-surface"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpiCards.map((c) => {
          const up = c.delta >= 0;
          return (
            <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint text-brand">
                  {c.label.includes('Order') ? (
                    <RiShoppingBag3Line className="h-4 w-4" />
                  ) : (
                    <RiMoneyRupeeCircleLine className="h-4 w-4" />
                  )}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${up ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                >
                  {up ? (
                    <RiArrowUpLine className="h-3 w-3" />
                  ) : (
                    <RiArrowDownLine className="h-3 w-3" />
                  )}
                  {Math.abs(c.delta)}%
                </span>
              </div>
              <div className="mt-2.5 text-xl font-extrabold text-ink">
                {loading ? (
                  <span className="inline-block h-6 w-20 animate-pulse rounded bg-slate-100" />
                ) : (
                  c.val
                )}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-ink-muted">{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* Sales Overview Chart */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-ink">Sales Overview</h2>
            <p className="text-xs text-ink-muted">
              Shipping revenue (₹{Number(m.shippingRevenue || 0).toLocaleString('en-IN')}) and tax
              tracked separately from merchandise sales.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {(['revenue', 'orders', 'unitsSold'] as const).map((metric) => (
              <button
                key={metric}
                type="button"
                onClick={() => setChartMetric(metric)}
                className={`rounded-xl px-3 py-1.5 font-bold ${chartMetric === metric ? 'bg-brand text-white' : 'bg-surface text-ink-muted'}`}
              >
                {metric === 'revenue' ? 'Revenue' : metric === 'orders' ? 'Orders' : 'Units Sold'}
              </button>
            ))}
            <select
              value={granularity}
              onChange={(e) => setGranularity(e.target.value as any)}
              className="rounded-xl border border-line bg-surface px-3 py-1.5 font-bold"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>
        {trends.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-xs text-ink-muted">
            No sales trend data in the selected date range.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMetric === 'revenue' ? (
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--color-brand)"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              ) : (
                <BarChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey={chartMetric} fill="var(--color-brand)" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Channels & Categories */}
      <SalesBreakdown
        channels={channels}
        categoriesData={categoriesData}
        statusData={statusData}
        setOrderStatus={setOrderStatus}
      />

      {/* Payment Method Analytics */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5 text-sm font-extrabold text-ink">
          Payment Method Analytics
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Transactions</th>
                <th className="px-4 py-3">Successful</th>
                <th className="px-4 py-3">Failed</th>
                <th className="px-4 py-3">Refunded</th>
                <th className="px-4 py-3">Total Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {paymentsData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-ink-muted">
                    No payment records in this period.
                  </td>
                </tr>
              ) : (
                paymentsData.map((p) => (
                  <tr key={p.method}>
                    <td className="px-4 py-3 font-bold text-ink">{p.method}</td>
                    <td className="px-4 py-3">{p.transactionCount}</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">{p.successfulPayments}</td>
                    <td className="px-4 py-3 font-bold text-rose-600">{p.failedPayments}</td>
                    <td className="px-4 py-3 text-amber-700">
                      ₹{Number(p.refundedAmount).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-extrabold text-brand-dark">
                      ₹{Number(p.totalCollected).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top-Selling Products */}
      <ProductSalesTable
        prodMeta={prodMeta}
        prodSearch={prodSearch}
        setProdSearch={setProdSearch}
        setProdPage={setProdPage}
        products={products}
        prodPage={prodPage}
      />

      {/* Sales Details Table */}
      <TransactionsTable
        txnMeta={txnMeta}
        txnSearch={txnSearch}
        setTxnSearch={setTxnSearch}
        setTxnPage={setTxnPage}
        loading={loading}
        txns={txns}
        txnPage={txnPage}
      />
    </div>
  );
};
