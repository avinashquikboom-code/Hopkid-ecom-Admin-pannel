import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  RiShoppingBag3Line,
  RiSearchLine,
  RiFilter3Line,
  RiRefreshLine,
  RiEyeLine,
  RiPrinterLine,
  RiDownload2Line,
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiArrowUpSLine,
  RiArrowDownSLine,
  RiTruckLine,
  RiFileTextLine,
  RiTimeLine,
} from '@remixicon/react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { getAccessToken } from '../services/apiClient';
import { useAdminAuth } from '../context/AuthContext';

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
  'REFUNDED',
] as const;

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'] as const;

const CHANNELS = [
  { value: 'ECOM_WEB', label: 'Website' },
  { value: 'ECOM_APP', label: 'Customer App' },
  { value: 'POS', label: 'POS' },
] as const;

type DatePreset = 'all' | 'today' | '7d' | '30d' | 'custom';

interface OrderRow {
  id: string;
  orderNumber: string;
  channel: string;
  status: string;
  paymentStatus: string;
  subtotal: string | number;
  discountTotal: string | number;
  taxTotal: string | number;
  shippingTotal: string | number;
  grandTotal: string | number;
  amountPaid: number;
  outstandingAmount: number;
  refundedAmount: number;
  allowedTransitions?: string[];
  createdAt: string;
  updatedAt: string;
  customer?: { id: string; fullName: string; email?: string; phone?: string } | null;
  warehouse?: { id: string; code: string; name: string } | null;
  items?: any[];
  payments?: any[];
  invoice?: { id: string; invoiceNumber: string; issuedAt: string } | null;
  delivery?: any | null;
  shippingAddress?: any | null;
  statusHistory?: any[];
  internalNotes?: string | null;
}

const columnHelper = createColumnHelper<OrderRow>();

const formatCurrency = (val: string | number | undefined | null) =>
  `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  CONFIRMED: 'bg-sky-50 text-sky-700 border-sky-200',
  PROCESSING: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PACKED: 'bg-violet-50 text-violet-700 border-violet-200',
  SHIPPED: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  OUT_FOR_DELIVERY: 'bg-teal-50 text-teal-700 border-teal-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
  RETURNED: 'bg-orange-50 text-orange-700 border-orange-200',
  REFUNDED: 'bg-slate-100 text-slate-700 border-slate-200',
};

const PAYMENT_BADGE: Record<string, string> = {
  PAID: 'bg-emerald-50 text-emerald-700',
  PENDING: 'bg-amber-50 text-amber-700',
  FAILED: 'bg-rose-50 text-rose-700',
  REFUNDED: 'bg-slate-100 text-slate-700',
};

const CHANNEL_LABELS: Record<string, string> = {
  ECOM_WEB: 'Website',
  ECOM_APP: 'Customer App',
  POS: 'POS',
};

const computeDateRange = (preset: DatePreset, customStart: string, customEnd: string) => {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  if (preset === 'today') {
    return { startDate: startOfDay(now).toISOString(), endDate: endOfDay(now).toISOString() };
  }
  if (preset === '7d') {
    const d = new Date(now);
    d.setDate(d.getDate() - 6);
    return { startDate: startOfDay(d).toISOString(), endDate: endOfDay(now).toISOString() };
  }
  if (preset === '30d') {
    const d = new Date(now);
    d.setDate(d.getDate() - 29);
    return { startDate: startOfDay(d).toISOString(), endDate: endOfDay(now).toISOString() };
  }
  if (preset === 'custom') {
    return {
      startDate: customStart ? new Date(`${customStart}T00:00:00`).toISOString() : undefined,
      endDate: customEnd ? new Date(`${customEnd}T23:59:59`).toISOString() : undefined,
    };
  }
  return { startDate: undefined, endDate: undefined };
};

export const OrdersPage: React.FC = () => {
  const { id: routeOrderId } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasPermission } = useAdminAuth();

  const canUpdate = hasPermission('orders.update');
  const canExport = hasPermission('orders.export');

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filter inputs + applied filters
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [paymentFilter, setPaymentFilter] = useState(searchParams.get('paymentStatus') || '');
  const [channelFilter, setChannelFilter] = useState(searchParams.get('channel') || '');
  const [datePreset, setDatePreset] = useState<DatePreset>((searchParams.get('range') as DatePreset) || 'all');
  const [customStart, setCustomStart] = useState(searchParams.get('startDate') || '');
  const [customEnd, setCustomEnd] = useState(searchParams.get('endDate') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [sortBy, setSortBy] = useState<'createdAt' | 'grandTotal' | 'orderNumber' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Row selection
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  // Order detail drawer
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Invoice modal
  const [invoiceModal, setInvoiceModal] = useState<{ invoice: any; order: OrderRow } | null>(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const dateRange = useMemo(
    () => computeDateRange(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd]
  );

  const buildQueryString = useCallback(
    (includePaging = true) => {
      const qs = new URLSearchParams();
      if (includePaging) {
        qs.set('page', String(page));
        qs.set('limit', '20');
      }
      if (debouncedSearch) qs.set('search', debouncedSearch);
      if (statusFilter) qs.set('status', statusFilter);
      if (paymentFilter) qs.set('paymentStatus', paymentFilter);
      if (channelFilter) qs.set('channel', channelFilter);
      if (dateRange.startDate) qs.set('startDate', dateRange.startDate);
      if (dateRange.endDate) qs.set('endDate', dateRange.endDate);
      qs.set('sortBy', sortBy);
      qs.set('sortOrder', sortOrder);
      return qs.toString();
    },
    [page, debouncedSearch, statusFilter, paymentFilter, channelFilter, dateRange, sortBy, sortOrder]
  );

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const listQs = buildQueryString(true);
      const statsQs = new URLSearchParams();
      if (channelFilter) statsQs.set('channel', channelFilter);
      if (dateRange.startDate) statsQs.set('startDate', dateRange.startDate);
      if (dateRange.endDate) statsQs.set('endDate', dateRange.endDate);

      const [listRes, statsRes] = await Promise.all([
        ecommerceAdminApi.getOrders(listQs),
        ecommerceAdminApi.getOrderStats(statsQs.toString()),
      ]);
      setOrders(listRes.data || []);
      if (listRes.meta) setMeta(listRes.meta);
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [buildQueryString, channelFilter, dateRange]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  // Sync URL params when navigating
  useEffect(() => {
    if (routeOrderId) return;
    const next = new URLSearchParams();
    if (debouncedSearch) next.set('search', debouncedSearch);
    if (statusFilter) next.set('status', statusFilter);
    if (paymentFilter) next.set('paymentStatus', paymentFilter);
    if (channelFilter) next.set('channel', channelFilter);
    if (datePreset !== 'all') next.set('range', datePreset);
    if (page > 1) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [routeOrderId, debouncedSearch, statusFilter, paymentFilter, channelFilter, datePreset, page, setSearchParams]);

  const openOrderDetail = useCallback(async (orderOrId: OrderRow | string) => {
    setDetailLoading(true);
    const id = typeof orderOrId === 'string' ? orderOrId : orderOrId.id;
    if (typeof orderOrId !== 'string') {
      setSelectedOrder(orderOrId);
      setNextStatus(orderOrId.status);
      setInternalNotes(orderOrId.internalNotes || '');
      setStatusNote('');
    }
    try {
      const res = await ecommerceAdminApi.getOrder(id);
      setSelectedOrder(res.data);
      setNextStatus(res.data.status);
      setInternalNotes(res.data.internalNotes || '');
      setStatusNote('');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load order details');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeOrderId) {
      void openOrderDetail(routeOrderId);
    }
  }, [routeOrderId, openOrderDetail]);

  const closeDetailDrawer = () => {
    setSelectedOrder(null);
    if (routeOrderId) {
      navigate('/orders');
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setPaymentFilter('');
    setChannelFilter('');
    setDatePreset('all');
    setCustomStart('');
    setCustomEnd('');
    setPage(1);
  };

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !canUpdate) return;
    if (nextStatus === 'CANCELLED' && selectedOrder.status !== 'CANCELLED' && !statusNote.trim()) {
      showToast('error', 'Please enter a cancellation reason.');
      return;
    }

    setUpdatingStatus(true);
    try {
      const res = await ecommerceAdminApi.updateOrderStatus(selectedOrder.id, {
        status: nextStatus,
        note: statusNote.trim() || undefined,
        reason: nextStatus === 'CANCELLED' ? statusNote.trim() : undefined,
        internalNotes,
      });
      setSelectedOrder(res.data);
      setStatusNote('');
      showToast('success', `Order ${selectedOrder.orderNumber} updated to ${res.data.status}.`);
      await loadOrders();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update order status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleViewInvoice = async (orderId: string) => {
    setInvoiceLoading(true);
    try {
      const res = await ecommerceAdminApi.getOrderInvoice(orderId);
      setInvoiceModal(res.data);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load invoice');
    } finally {
      setInvoiceLoading(false);
    }
  };

  const handleExportCsv = async (onlySelected = false) => {
    if (!canExport) return;
    try {
      const qs = new URLSearchParams(buildQueryString(false));
      if (onlySelected) {
        const ids = Object.keys(selectedIds).filter((k) => selectedIds[k]);
        if (!ids.length) return;
        qs.set('ids', ids.join(','));
      }
      const url = ecommerceAdminApi.getOrdersExportUrl(qs.toString());
      const token = getAccessToken();
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `hopkid-orders-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
      showToast('success', 'Orders CSV exported.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to export orders');
    }
  };

  const selectedCount = useMemo(
    () => Object.values(selectedIds).filter(Boolean).length,
    [selectedIds]
  );

  const toggleAllVisible = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    if (checked) {
      orders.forEach((o) => {
        next[o.id] = true;
      });
    }
    setSelectedIds(next);
  };

  const toggleSort = (field: 'createdAt' | 'grandTotal' | 'orderNumber' | 'status') => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'select',
        header: () => (
          <input
            type="checkbox"
            checked={orders.length > 0 && orders.every((o) => selectedIds[o.id])}
            onChange={(e) => toggleAllVisible(e.target.checked)}
            aria-label="Select all orders"
            className="h-4 w-4 cursor-pointer accent-brand-dark"
          />
        ),
        cell: (info) => {
          const id = info.row.original.id;
          return (
            <input
              type="checkbox"
              checked={Boolean(selectedIds[id])}
              onChange={(e) =>
                setSelectedIds((prev) => ({ ...prev, [id]: e.target.checked }))
              }
              aria-label={`Select order ${info.row.original.orderNumber}`}
              className="h-4 w-4 cursor-pointer accent-brand-dark"
            />
          );
        },
      }),
      columnHelper.accessor('orderNumber', {
        header: 'Order Number',
        cell: (info) => (
          <button
            type="button"
            onClick={() => void openOrderDetail(info.row.original)}
            className="cursor-pointer font-mono text-xs font-bold text-brand-dark hover:underline"
          >
            {info.getValue()}
          </button>
        ),
      }),
      columnHelper.accessor('customer', {
        header: 'Customer',
        cell: (info) => {
          const cust = info.getValue();
          if (!cust) return <span className="text-xs text-ink-muted">Guest Checkout</span>;
          return (
            <div className="min-w-[140px]">
              <Link
                to={`/customers?search=${encodeURIComponent(cust.email || cust.fullName)}`}
                className="text-xs font-semibold text-ink hover:text-brand-dark hover:underline"
              >
                {cust.fullName}
              </Link>
              <p className="text-[11px] text-ink-muted">{cust.phone || cust.email || '—'}</p>
            </div>
          );
        },
      }),
      columnHelper.accessor('channel', {
        header: 'Channel',
        cell: (info) => (
          <span className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
            {CHANNEL_LABELS[info.getValue()] || info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('createdAt', {
        header: 'Order Date',
        cell: (info) => (
          <span className="whitespace-nowrap text-xs text-ink-muted">
            {new Date(info.getValue()).toLocaleString()}
          </span>
        ),
      }),
      columnHelper.accessor('grandTotal', {
        header: 'Total Amount',
        cell: (info) => (
          <span className="font-semibold text-ink">{formatCurrency(info.getValue())}</span>
        ),
      }),
      columnHelper.accessor('paymentStatus', {
        header: 'Payment Status',
        cell: (info) => {
          const p = info.getValue();
          return (
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                PAYMENT_BADGE[p] || 'bg-slate-100 text-slate-700'
              }`}
            >
              {p}
            </span>
          );
        },
      }),
      columnHelper.accessor('status', {
        header: 'Order Status',
        cell: (info) => {
          const s = info.getValue();
          return (
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                STATUS_BADGE[s] || 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {s.replace(/_/g, ' ')}
            </span>
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: (info) => {
          const row = info.row.original;
          return (
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => void openOrderDetail(row)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-ink hover:bg-mint"
              >
                <RiEyeLine className="h-3.5 w-3.5" />
                View
              </button>
              <button
                type="button"
                onClick={() => void handleViewInvoice(row.id)}
                title="View / Print Invoice"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2 py-1 text-xs font-semibold text-ink-muted hover:bg-[#F5F5F5]"
              >
                <RiFileTextLine className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        },
      }),
    ],
    [orders, selectedIds, openOrderDetail]
  );

  const table = useReactTable({
    data: orders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  const statCards = [
    { label: 'Total Orders', value: stats.totalOrders, cls: 'text-ink' },
    { label: 'Pending', value: stats.pendingOrders, cls: 'text-amber-600' },
    { label: 'Processing', value: stats.processingOrders, cls: 'text-indigo-600' },
    { label: 'Delivered', value: stats.deliveredOrders, cls: 'text-emerald-600' },
    { label: 'Cancelled', value: stats.cancelledOrders, cls: 'text-rose-600' },
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), cls: 'text-brand-dark' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Orders Management
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Manage Website, Customer App, and POS orders with lifecycle validation and GST invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-[#F5F5F5]"
          >
            <RiRefreshLine className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {canExport && (
            <button
              type="button"
              onClick={() => void handleExportCsv(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              <RiDownload2Line className="h-4 w-4" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Toast */}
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
              <RiCheckLine className="h-4 w-4 shrink-0" />
            ) : (
              <RiErrorWarningLine className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
            <RiCloseLine className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Order Statistics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-white p-4">
            <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
              {c.label}
            </p>
            <p className={`mt-1 font-brand text-xl font-bold sm:text-2xl ${c.cls}`}>
              {typeof c.value === 'number' ? c.value.toLocaleString() : c.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search & Filters Toolbar */}
      <div className="space-y-3 rounded-2xl border border-line bg-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#949494]" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search order #, customer, email, mobile..."
              className="h-10 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-xs font-medium text-ink focus:border-brand-dark focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink focus:border-brand-dark focus:outline-none"
          >
            <option value="">All Order Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink focus:border-brand-dark focus:outline-none"
          >
            <option value="">All Payments</option>
            {PAYMENT_STATUSES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={channelFilter}
            onChange={(e) => {
              setChannelFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink focus:border-brand-dark focus:outline-none"
          >
            <option value="">All Channels</option>
            {CHANNELS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand px-3 text-xs font-bold text-white hover:bg-brand-dark"
            >
              <RiFilter3Line className="h-3.5 w-3.5" />
              Filter
            </button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="h-10 cursor-pointer rounded-xl border border-line px-3 text-xs font-semibold text-ink-muted hover:bg-[#F5F5F5]"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Date Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'all' as const, label: 'All Dates' },
            { id: 'today' as const, label: 'Today' },
            { id: '7d' as const, label: 'Last 7 Days' },
            { id: '30d' as const, label: 'Last 30 Days' },
            { id: 'custom' as const, label: 'Custom Range' },
          ].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDatePreset(d.id);
                setPage(1);
              }}
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition ${
                datePreset === d.id
                  ? 'bg-mint text-brand-dark'
                  : 'bg-[#F5F5F5] text-ink-muted hover:bg-line'
              }`}
            >
              {d.label}
            </button>
          ))}

          {datePreset === 'custom' && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => {
                  setCustomStart(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-line px-2.5 py-1 text-xs"
              />
              <span className="text-xs text-ink-muted">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => {
                  setCustomEnd(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-line px-2.5 py-1 text-xs"
              />
            </div>
          )}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-dark/30 bg-mint px-4 py-3 text-xs">
          <span className="font-bold text-brand-dark">
            {selectedCount} order{selectedCount > 1 ? 's' : ''} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {canExport && (
              <button
                type="button"
                onClick={() => void handleExportCsv(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 font-semibold text-white hover:bg-brand-dark"
              >
                <RiDownload2Line className="h-3.5 w-3.5" />
                Export Selected
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedIds({})}
              className="cursor-pointer rounded-lg border border-brand-dark/30 bg-white px-3 py-1.5 font-semibold text-brand-dark"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* API Error State */}
      {error && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700 sm:flex-row">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Desktop / Tablet TanStack Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-xs">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-line bg-surface text-ink-muted uppercase">
                  {hg.headers.map((header) => {
                    const colId = header.column.id;
                    const sortable = ['orderNumber', 'createdAt', 'grandTotal', 'status'].includes(colId);
                    return (
                      <th key={header.id} className="px-4 py-3 font-semibold">
                        {sortable ? (
                          <button
                            type="button"
                            onClick={() => toggleSort(colId as any)}
                            className="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {sortBy === colId &&
                              (sortOrder === 'asc' ? (
                                <RiArrowUpSLine className="h-3.5 w-3.5" />
                              ) : (
                                <RiArrowDownSLine className="h-3.5 w-3.5" />
                              ))}
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="px-4 py-4">
                      <div className="h-4 w-full rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <RiShoppingBag3Line className="mx-auto h-10 w-10 text-[#949494]" />
                    <p className="mt-2 font-brand text-base font-bold text-ink">
                      No orders found
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Orders placed on the Website, Customer App, or POS will appear here automatically.
                    </p>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-mint/40">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="h-36 animate-pulse rounded-2xl border border-line bg-white" />
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center">
            <RiShoppingBag3Line className="mx-auto h-9 w-9 text-[#949494]" />
            <p className="mt-2 font-brand text-base font-bold text-ink">
              No orders found
            </p>
          </div>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-bold text-brand-dark">{o.orderNumber}</p>
                  <p className="mt-0.5 text-sm font-semibold text-ink">
                    {o.customer?.fullName || 'Guest Checkout'}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    STATUS_BADGE[o.status] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {o.status.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-ink-muted">
                <span>{CHANNEL_LABELS[o.channel] || o.channel}</span>
                <span className="font-bold text-ink">{formatCurrency(o.grandTotal)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#F2F2F2] pt-2.5 text-xs">
                <span className="text-ink-muted">{new Date(o.createdAt).toLocaleDateString()}</span>
                <button
                  type="button"
                  onClick={() => void openOrderDetail(o)}
                  className="font-bold text-brand-dark"
                >
                  View Order →
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs text-ink-muted sm:flex-row">
        <span>
          Page <strong className="text-ink">{meta.page}</strong> of{' '}
          <strong className="text-ink">{meta.totalPages}</strong> ({meta.total.toLocaleString()} orders)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer rounded-lg border border-line px-3 py-1.5 font-semibold text-ink hover:bg-[#F5F5F5] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            className="cursor-pointer rounded-lg border border-line px-3 py-1.5 font-semibold text-ink hover:bg-[#F5F5F5] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Right-Side Order Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-brand text-xl font-bold text-ink">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-ink-muted">
                  {new Date(selectedOrder.createdAt).toLocaleString()} •{' '}
                  {CHANNEL_LABELS[selectedOrder.channel] || selectedOrder.channel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={invoiceLoading}
                  onClick={() => void handleViewInvoice(selectedOrder.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#F5F5F5]"
                >
                  <RiPrinterLine className="h-3.5 w-3.5" />
                  Invoice
                </button>
                <button
                  type="button"
                  onClick={closeDetailDrawer}
                  className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
                >
                  <RiCloseLine className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              {detailLoading && (
                <div className="rounded-xl bg-surface p-3 text-center text-ink-muted">
                  Refreshing latest order details...
                </div>
              )}

              {/* Customer & Shipping */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface p-3.5">
                  <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    Customer
                  </p>
                  <p className="mt-1 font-bold text-ink">
                    {selectedOrder.customer?.fullName || 'Guest Checkout'}
                  </p>
                  <p className="text-ink-muted">{selectedOrder.customer?.email || '—'}</p>
                  <p className="text-ink-muted">{selectedOrder.customer?.phone || '—'}</p>
                </div>

                <div className="rounded-xl border border-line bg-surface p-3.5">
                  <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    Delivery &amp; Warehouse
                  </p>
                  <p className="mt-1 font-semibold text-ink">
                    {selectedOrder.warehouse?.name || 'Primary Warehouse'}
                  </p>
                  {selectedOrder.delivery ? (
                    <p className="mt-0.5 flex items-center gap-1 text-brand-dark">
                      <RiTruckLine className="h-3.5 w-3.5" />
                      {selectedOrder.delivery.status} ({selectedOrder.delivery.agentUser?.fullName || 'Agent'})
                    </p>
                  ) : (
                    <p className="text-ink-muted">Not assigned to courier yet</p>
                  )}
                  {selectedOrder.shippingAddress && (
                    <p className="mt-1 text-[11px] text-ink-muted">
                      {[
                        selectedOrder.shippingAddress.line1,
                        selectedOrder.shippingAddress.city,
                        selectedOrder.shippingAddress.state,
                        selectedOrder.shippingAddress.postalCode,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="mb-2 font-bold tracking-wider text-ink-muted uppercase">
                  Order Items ({(selectedOrder.items || []).length})
                </h3>
                <div className="divide-y divide-[#F0F0F0] rounded-xl border border-line">
                  {(selectedOrder.items || []).map((it: any) => {
                    const img =
                      it.variant?.images?.[0] ||
                      it.variant?.product?.images?.[0] ||
                      null;
                    return (
                      <div key={it.id} className="flex items-center justify-between gap-3 p-3">
                        <div className="flex items-center gap-3">
                          {img ? (
                            <img
                              src={img}
                              alt={it.productName}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F5F5] text-[#949494]">
                              <RiShoppingBag3Line className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-ink">{it.productName}</p>
                            <p className="text-[11px] text-ink-muted">
                              SKU: {it.sku}
                              {it.variant?.size ? ` • Size: ${it.variant.size}` : ''}
                              {it.variant?.color ? ` • ${it.variant.color}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-ink">{formatCurrency(it.lineTotal)}</p>
                          <p className="text-[11px] text-ink-muted">
                            {it.quantity} × {formatCurrency(it.unitPrice)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Price Breakdown & Payment */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 rounded-xl border border-line p-3.5">
                  <p className="font-bold tracking-wider text-ink-muted uppercase">Price Breakdown</p>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Subtotal</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Discount</span>
                    <span className="text-emerald-700">-{formatCurrency(selectedOrder.discountTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Tax</span>
                    <span>{formatCurrency(selectedOrder.taxTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Shipping</span>
                    <span>{formatCurrency(selectedOrder.shippingTotal)}</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-1.5 font-bold text-ink">
                    <span>Final Payable</span>
                    <span>{formatCurrency(selectedOrder.grandTotal)}</span>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-line p-3.5">
                  <p className="font-bold tracking-wider text-ink-muted uppercase">Payment Summary</p>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Status</span>
                    <span className="font-bold">{selectedOrder.paymentStatus}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Amount Paid</span>
                    <span className="font-semibold text-emerald-700">
                      {formatCurrency(selectedOrder.amountPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Outstanding</span>
                    <span className="font-semibold text-rose-700">
                      {formatCurrency(selectedOrder.outstandingAmount)}
                    </span>
                  </div>
                  {(selectedOrder.payments || []).slice(0, 2).map((p: any) => (
                    <p key={p.id} className="pt-1 text-[11px] text-ink-muted">
                      {p.method} ({p.provider || 'Direct'}) • Ref: {p.transactionRef || '—'}
                    </p>
                  ))}
                </div>
              </div>

              {/* Order Timeline */}
              {Array.isArray(selectedOrder.statusHistory) && selectedOrder.statusHistory.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-1.5 font-bold tracking-wider text-ink-muted uppercase">
                    <RiTimeLine className="h-3.5 w-3.5" />
                    Status Timeline
                  </h3>
                  <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
                    {selectedOrder.statusHistory.map((h: any, idx: number) => (
                      <div key={idx} className="flex items-start justify-between gap-2 text-[11px]">
                        <div>
                          <span className="font-bold text-ink">
                            {h.from} → {h.to}
                          </span>
                          {h.note && <p className="text-ink-muted">{h.note}</p>}
                        </div>
                        <span className="whitespace-nowrap text-ink-muted">
                          {h.changedAt ? new Date(h.changedAt).toLocaleString() : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Update Form */}
              {canUpdate && (
                <form onSubmit={handleStatusUpdate} className="space-y-3 rounded-xl border border-line bg-surface p-4">
                  <p className="font-bold tracking-wider text-ink uppercase">
                    Update Order Status
                  </p>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-xs font-bold text-ink"
                  >
                    <option value={selectedOrder.status}>{selectedOrder.status} (Current)</option>
                    {(selectedOrder.allowedTransitions || []).map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder={
                      nextStatus === 'CANCELLED'
                        ? 'Cancellation reason (required)...'
                        : 'Status transition note (optional)...'
                    }
                    className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs"
                  />

                  <textarea
                    rows={2}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Internal admin notes..."
                    className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs"
                  />

                  <button
                    type="submit"
                    disabled={updatingStatus}
                    className="w-full cursor-pointer rounded-xl bg-brand py-2.5 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50"
                  >
                    {updatingStatus ? 'Updating...' : 'Save Order Update'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Invoice View & Print Modal */}
      {invoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-4 print:hidden">
              <h3 className="font-brand text-xl font-bold text-ink">
                Tax Invoice — {invoiceModal.invoice.invoiceNumber}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark"
                >
                  <RiPrinterLine className="h-4 w-4" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceModal(null)}
                  className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
                >
                  <RiCloseLine className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-4 text-xs text-ink">
              <div className="flex justify-between">
                <div>
                  <img src="/hopkid-wordmark.png" alt="Hopkid" className="mb-1 h-auto w-28" />
                  <p className="text-xs font-bold text-ink">HOPKID RETAIL</p>
                  <p className="text-ink-muted">Order #: {invoiceModal.order.orderNumber}</p>
                  <p className="text-ink-muted">
                    Issued: {new Date(invoiceModal.invoice.issuedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">Billed To:</p>
                  <p>{invoiceModal.order.customer?.fullName || 'Guest'}</p>
                  <p className="text-ink-muted">{invoiceModal.order.customer?.email || ''}</p>
                  <p className="text-ink-muted">{invoiceModal.order.customer?.phone || ''}</p>
                </div>
              </div>

              <table className="w-full border-collapse border border-line text-left">
                <thead>
                  <tr className="bg-surface">
                    <th className="border border-line px-3 py-2">Item</th>
                    <th className="border border-line px-3 py-2">SKU</th>
                    <th className="border border-line px-3 py-2 text-right">Qty</th>
                    <th className="border border-line px-3 py-2 text-right">Price</th>
                    <th className="border border-line px-3 py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoiceModal.order.items || []).map((it: any) => (
                    <tr key={it.id}>
                      <td className="border border-line px-3 py-2">{it.productName}</td>
                      <td className="border border-line px-3 py-2 font-mono">{it.sku}</td>
                      <td className="border border-line px-3 py-2 text-right">{it.quantity}</td>
                      <td className="border border-line px-3 py-2 text-right">
                        {formatCurrency(it.unitPrice)}
                      </td>
                      <td className="border border-line px-3 py-2 text-right font-semibold">
                        {formatCurrency(it.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="ml-auto max-w-xs space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(invoiceModal.order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>-{formatCurrency(invoiceModal.order.discountTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{formatCurrency(invoiceModal.order.taxTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{formatCurrency(invoiceModal.order.shippingTotal)}</span>
                </div>
                <div className="flex justify-between border-t border-line pt-1.5 text-sm font-bold">
                  <span>Grand Total</span>
                  <span>{formatCurrency(invoiceModal.order.grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
