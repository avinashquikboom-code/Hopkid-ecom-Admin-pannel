import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  RiLoader4Line,
  RiMoneyRupeeCircleLine,
  RiRefreshLine,
  RiSearchLine,
  RiShoppingBag3Line,
} from '@remixicon/react';
import { salesReportsApi } from '../services/sales-reports.api';
import { categoriesApi } from '../services/categories.api';
import { brandsApi } from '../services/brands.api';
import { inventoryApi } from '../services/inventory.api';

const DATE_PRESETS = [
  { key: 'TODAY', label: 'Today' },
  { key: 'YESTERDAY', label: 'Yesterday' },
  { key: 'LAST_7_DAYS', label: 'Last 7 Days' },
  { key: 'LAST_30_DAYS', label: 'Last 30 Days' },
  { key: 'THIS_MONTH', label: 'This Month' },
  { key: 'LAST_MONTH', label: 'Last Month' },
  { key: 'THIS_YEAR', label: 'This Year' },
  { key: 'CUSTOM', label: 'Custom' },
] as const;

const resolvePresetDates = (preset: string): { startDate: string; endDate: string } => {
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  if (preset === 'TODAY') return { startDate: fmt(now), endDate: fmt(now) };
  if (preset === 'YESTERDAY') {
    const y = new Date(now.getTime() - 86400000);
    return { startDate: fmt(y), endDate: fmt(y) };
  }
  if (preset === 'LAST_7_DAYS') {
    return { startDate: fmt(new Date(now.getTime() - 7 * 86400000)), endDate: fmt(now) };
  }
  if (preset === 'THIS_MONTH') {
    return { startDate: fmt(new Date(now.getFullYear(), now.getMonth(), 1)), endDate: fmt(now) };
  }
  if (preset === 'LAST_MONTH') {
    const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const e = new Date(now.getFullYear(), now.getMonth(), 0);
    return { startDate: fmt(s), endDate: fmt(e) };
  }
  if (preset === 'THIS_YEAR') {
    return { startDate: fmt(new Date(now.getFullYear(), 0, 1)), endDate: fmt(now) };
  }
  return { startDate: fmt(new Date(now.getTime() - 30 * 86400000)), endDate: fmt(now) };
};

const downloadCsv = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const SalesReportPage: React.FC = () => {
  const initialRange = resolvePresetDates('LAST_30_DAYS');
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
    [startDate, endDate, channel, orderStatus, paymentStatus, paymentMethod, categoryId, brandId, warehouseId]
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
      const r = resolvePresetDates(key);
      setStartDate(r.startDate);
      setEndDate(r.endDate);
    }
  };

  const resetFilters = () => {
    const r = resolvePresetDates('LAST_30_DAYS');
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
      const csv = await salesReportsApi.downloadExportCsv(baseParams);
      downloadCsv(csv, `hopkid-sales-report-${startDate}-to-${endDate}.csv`);
      showToast('Sales report CSV exported');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const m = overview?.metrics || {};
  const ch = overview?.changes || {};

  const kpiCards = [
    { label: 'Gross Sales', val: `₹${Number(m.grossSales || 0).toLocaleString('en-IN')}`, delta: ch.grossSales ?? 0 },
    { label: 'Total Discounts', val: `₹${Number(m.totalDiscounts || 0).toLocaleString('en-IN')}`, delta: ch.totalDiscounts ?? 0 },
    { label: 'Total Refunds', val: `₹${Number(m.totalRefunds || 0).toLocaleString('en-IN')}`, delta: ch.totalRefunds ?? 0 },
    { label: 'Net Sales', val: `₹${Number(m.netSales || 0).toLocaleString('en-IN')}`, delta: ch.netSales ?? 0 },
    { label: 'Total Orders', val: Number(m.totalOrders || 0).toLocaleString('en-IN'), delta: ch.totalOrders ?? 0 },
    { label: 'Avg Order Value', val: `₹${Number(m.averageOrderValue || 0).toLocaleString('en-IN')}`, delta: ch.averageOrderValue ?? 0 },
    { label: 'Items Sold', val: Number(m.itemsSold || 0).toLocaleString('en-IN'), delta: ch.itemsSold ?? 0 },
    { label: 'Tax Collected', val: `₹${Number(m.taxCollected || 0).toLocaleString('en-IN')}`, delta: ch.taxCollected ?? 0 },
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
            Monitor revenue, orders, sales performance and business growth across all sales channels.
          </p>
          {overview?.lastUpdatedAt && (
            <p className="mt-1 text-[11px] text-[#8A8A8A]">
              Last updated: {new Date(overview.lastUpdatedAt).toLocaleString('en-IN')}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" onClick={() => void handleExportCsv()} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface">
            <RiDownload2Line className="h-4 w-4 text-brand" />
            <span>Export CSV</span>
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface">
            <RiFilePdfLine className="h-4 w-4 text-rose-600" />
            <span>Export PDF</span>
          </button>
          <button type="button" onClick={() => { void loadAnalytics(); void loadProducts(); void loadTxns(); }} className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark">
            <RiRefreshLine className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Global Filters */}
      <div className="space-y-3 rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs">
        <div className="flex flex-wrap gap-1.5">
          {DATE_PRESETS.map((p) => (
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
          <input type="date" value={startDate} onChange={(e) => { setPreset('CUSTOM'); setStartDate(e.target.value); }} className="rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
          <input type="date" value={endDate} onChange={(e) => { setPreset('CUSTOM'); setEndDate(e.target.value); }} className="rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
          <select value={channel} onChange={(e) => setChannel(e.target.value)} className="rounded-xl border border-line bg-surface px-3 py-2 font-medium">
            <option value="ALL">All Channels</option>
            <option value="ECOM_WEB">Website</option>
            <option value="ECOM_APP">Flutter App</option>
            <option value="POS">POS</option>
          </select>
          <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)} className="rounded-xl border border-line bg-surface px-3 py-2 font-medium">
            <option value="ALL">All Order Statuses</option>
            {['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className="rounded-xl border border-line bg-surface px-3 py-2 font-medium">
            <option value="ALL">All Payment Statuses</option>
            {['PENDING', 'PAID', 'FAILED', 'REFUNDED'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-xl border border-line bg-surface px-3 py-2 font-medium">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="rounded-xl border border-line bg-surface px-3 py-2 font-medium">
            <option value="">All Brands</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <div className="flex gap-1.5">
            <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="flex-1 rounded-xl border border-line bg-surface px-2.5 py-2 font-medium">
              <option value="">All Warehouses</option>
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <button type="button" onClick={resetFilters} className="rounded-xl border border-line px-3 py-2 font-bold text-ink-muted hover:bg-surface">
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
                  {c.label.includes('Order') ? <RiShoppingBag3Line className="h-4 w-4" /> : <RiMoneyRupeeCircleLine className="h-4 w-4" />}
                </span>
                <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${up ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {up ? <RiArrowUpLine className="h-3 w-3" /> : <RiArrowDownLine className="h-3 w-3" />}
                  {Math.abs(c.delta)}%
                </span>
              </div>
              <div className="mt-2.5 text-xl font-extrabold text-ink">
                {loading ? <span className="inline-block h-6 w-20 animate-pulse rounded bg-slate-100" /> : c.val}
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
            <p className="text-xs text-ink-muted">Shipping revenue (₹{Number(m.shippingRevenue || 0).toLocaleString('en-IN')}) and tax tracked separately from merchandise sales.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {(['revenue', 'orders', 'unitsSold'] as const).map((metric) => (
              <button key={metric} type="button" onClick={() => setChartMetric(metric)} className={`rounded-xl px-3 py-1.5 font-bold ${chartMetric === metric ? 'bg-brand text-white' : 'bg-surface text-ink-muted'}`}>
                {metric === 'revenue' ? 'Revenue' : metric === 'orders' ? 'Orders' : 'Units Sold'}
              </button>
            ))}
            <select value={granularity} onChange={(e) => setGranularity(e.target.value as any)} className="rounded-xl border border-line bg-surface px-3 py-1.5 font-bold">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>
        {trends.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-xs text-ink-muted">No sales trend data in the selected date range.</div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMetric === 'revenue' ? (
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="var(--color-brand)" strokeWidth={2.5} dot={{ r: 3 }} />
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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <h2 className="mb-3 text-base font-extrabold text-ink">Channel-Wise Sales</h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channels}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                <XAxis dataKey="channel" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                  {channels.map((_, idx) => (
                    <Cell key={idx} fill={['var(--color-brand)', 'var(--color-brand-dark)', 'var(--color-sunshine)'][idx % 3]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {channels.map((c) => (
              <div key={c.channel} className="flex items-center justify-between rounded-xl bg-surface px-3 py-2">
                <span className="font-bold text-ink">{c.channel}</span>
                <span className="text-ink-muted">{c.orders} orders · {c.unitsSold} units · AOV ₹{c.aov}</span>
                <span className="font-extrabold text-brand-dark">₹{Number(c.revenue).toLocaleString('en-IN')} ({c.sharePercent}%)</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <h2 className="mb-3 text-base font-extrabold text-ink">Category-Wise Sales & Order Status</h2>
          <div className="space-y-2 text-xs">
            {categoriesData.length === 0 ? (
              <div className="py-6 text-center text-ink-muted">No category sales in this period.</div>
            ) : (
              categoriesData.slice(0, 6).map((c) => (
                <div key={c.categoryName} className="space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className="text-ink">{c.categoryName}</span>
                    <span className="text-brand-dark">₹{Number(c.revenue).toLocaleString('en-IN')} ({c.contributionPercent}%)</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#F4F4F5]">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(c.contributionPercent, 100)}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-5">
            <h3 className="mb-2 text-xs font-extrabold uppercase text-ink-muted">Order Status Breakdown (Click to filter)</h3>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {statusData.filter((s) => s.count > 0).map((s) => (
                <button
                  key={s.status}
                  type="button"
                  onClick={() => setOrderStatus(s.status)}
                  className="rounded-xl border border-line bg-surface px-2.5 py-1 font-bold text-ink hover:border-brand"
                >
                  {s.status}: {s.count} ({s.percentage}%)
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method Analytics */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5 text-sm font-extrabold text-ink">Payment Method Analytics</div>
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
                <tr><td colSpan={6} className="px-4 py-6 text-center text-ink-muted">No payment records in this period.</td></tr>
              ) : (
                paymentsData.map((p) => (
                  <tr key={p.method}>
                    <td className="px-4 py-3 font-bold text-ink">{p.method}</td>
                    <td className="px-4 py-3">{p.transactionCount}</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">{p.successfulPayments}</td>
                    <td className="px-4 py-3 font-bold text-rose-600">{p.failedPayments}</td>
                    <td className="px-4 py-3 text-amber-700">₹{Number(p.refundedAmount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 font-extrabold text-brand-dark">₹{Number(p.totalCollected).toLocaleString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top-Selling Products */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-extrabold text-ink">Top-Selling Products ({prodMeta.total})</h2>
          <div className="relative w-64">
            <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input value={prodSearch} onChange={(e) => { setProdSearch(e.target.value); setProdPage(1); }} placeholder="Search product or SKU..." className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-xs" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Units Sold</th>
                <th className="px-4 py-3">Gross Revenue</th>
                <th className="px-4 py-3">Discounts</th>
                <th className="px-4 py-3">Net Revenue</th>
                <th className="px-4 py-3">Orders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-6 text-center text-ink-muted">No product sales found.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.productId}>
                    <td className="px-4 py-3 font-bold text-ink">{p.productName}</td>
                    <td className="px-4 py-3 font-mono text-ink-muted">{p.sku}</td>
                    <td className="px-4 py-3 text-ink-muted">{p.categoryName}</td>
                    <td className="px-4 py-3 font-bold">{p.unitsSold}</td>
                    <td className="px-4 py-3">₹{Number(p.grossRevenue).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-amber-700">₹{Number(p.discounts).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 font-extrabold text-brand-dark">₹{Number(p.netRevenue).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">{p.orders}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs">
          <span className="text-ink-muted">Page {prodMeta.page} of {prodMeta.totalPages || 1}</span>
          <div className="flex gap-2">
            <button type="button" disabled={prodPage <= 1} onClick={() => setProdPage((p) => p - 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Prev</button>
            <button type="button" disabled={prodPage >= (prodMeta.totalPages || 1)} onClick={() => setProdPage((p) => p + 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>

      {/* Sales Details Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-extrabold text-ink">Sales Transactions ({txnMeta.total})</h2>
          <div className="relative w-64">
            <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input value={txnSearch} onChange={(e) => { setTxnSearch(e.target.value); setTxnPage(1); }} placeholder="Search order # or customer..." className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-xs" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Subtotal</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Tax + Ship</th>
                <th className="px-4 py-3">Refund</th>
                <th className="px-4 py-3">Net Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center"><RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" /></td></tr>
              ) : txns.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-ink-muted">No transactions found.</td></tr>
              ) : (
                txns.map((t) => (
                  <tr key={t.id} className="hover:bg-surface">
                    <td className="px-4 py-3 font-mono font-bold text-ink">{t.orderNumber}</td>
                    <td className="px-4 py-3 text-ink-muted">{new Date(t.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3 font-semibold text-ink">{t.customerName}</td>
                    <td className="px-4 py-3 text-ink-muted">{t.channel}</td>
                    <td className="px-4 py-3">₹{Number(t.subtotal).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-amber-700">-₹{Number(t.discountTotal).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-ink-muted">₹{Number(t.taxTotal + t.shippingTotal).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-rose-600">₹{Number(t.refundAmount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 font-extrabold text-brand-dark">₹{Number(t.netAmount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 font-bold text-ink">{t.status} / {t.paymentStatus}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs">
          <span className="text-ink-muted">Page {txnMeta.page} of {txnMeta.totalPages || 1}</span>
          <div className="flex gap-2">
            <button type="button" disabled={txnPage <= 1} onClick={() => setTxnPage((p) => p - 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Prev</button>
            <button type="button" disabled={txnPage >= (txnMeta.totalPages || 1)} onClick={() => setTxnPage((p) => p + 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};
