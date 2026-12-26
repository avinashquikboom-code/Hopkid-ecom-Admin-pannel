import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  RiSearchLine,
  RiFilter3Line,
  RiRefreshLine,
  RiEyeLine,
  RiDownload2Line,
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiFileTextLine,
  RiStore2Line,
} from '@remixicon/react';
import { ordersApi } from '@/features/orders/api/orders.api';
import { saveFile } from '@/shared/lib/download';
import type { TimestampPreset } from '@/shared/lib/dateRange';
import { useAdminAuth } from '@/features/auth/context/AuthContext';
import { resolveTimestampRange } from '@/shared/lib/dateRange';
import { OrderTable } from '../components/OrderTable';
import { OrderCards } from '../components/OrderCards';
import { OrderDetailDrawer } from '../components/OrderDetailDrawer';
import { InvoiceDialog } from '../components/InvoiceDialog';
import { type OrderRow, formatCurrency, STATUS_BADGE, CHANNEL_LABELS } from '../lib/orders';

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

type DatePreset = Exclude<TimestampPreset, 'yesterday'>;

const columnHelper = createColumnHelper<OrderRow>();

const PAYMENT_BADGE: Record<string, string> = {
  PAID: 'bg-emerald-50 text-emerald-700',
  PENDING: 'bg-amber-50 text-amber-700',
  FAILED: 'bg-rose-50 text-rose-700',
  REFUNDED: 'bg-slate-100 text-slate-700',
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
  const [datePreset, setDatePreset] = useState<DatePreset>(
    (searchParams.get('range') as DatePreset) || 'all',
  );
  const [customStart, setCustomStart] = useState(searchParams.get('startDate') || '');
  const [customEnd, setCustomEnd] = useState(searchParams.get('endDate') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [sortBy, setSortBy] = useState<'createdAt' | 'grandTotal' | 'orderNumber' | 'status'>(
    'createdAt',
  );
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

  // Store / Branch assignment drawer
  const [assignOrder, setAssignOrder] = useState<OrderRow | null>(null);
  const [assignBranches, setAssignBranches] = useState<
    Array<{ id: number; code: string; name: string; city?: string | null; type?: string }>
  >([]);
  const [assignBranchesLoading, setAssignBranchesLoading] = useState(false);
  const [assignBranchId, setAssignBranchId] = useState('');
  const [assignReason, setAssignReason] = useState('');
  const [assignSaving, setAssignSaving] = useState(false);

  const openAssignDrawer = useCallback(async (order: OrderRow) => {
    setAssignOrder(order);
    setAssignBranchId(order.warehouse?.id ? String(order.warehouse.id) : '');
    setAssignReason('');
    setAssignBranchesLoading(true);
    try {
      const res = await ordersApi.getAssignableBranches();
      setAssignBranches(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setAssignBranches([]);
      showToast('error', err instanceof Error ? err.message : 'Failed to load active POS branches.');
    } finally {
      setAssignBranchesLoading(false);
    }
  }, []);

  const handleConfirmAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignOrder || !assignBranchId || assignSaving) return;
    setAssignSaving(true);
    try {
      const res = await ordersApi.assignStore(assignOrder.id, {
        branchId: Number(assignBranchId),
        reason: assignReason.trim() || undefined,
      });
      showToast(
        'success',
        `Order ${assignOrder.orderNumber} assigned to ${res.data?.warehouse?.name || 'selected store'}.`,
      );
      setAssignOrder(null);
      setAssignBranchId('');
      setAssignReason('');
      await loadOrders();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to assign store.');
    } finally {
      setAssignSaving(false);
    }
  };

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
    () => resolveTimestampRange(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd],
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
    [
      page,
      debouncedSearch,
      statusFilter,
      paymentFilter,
      channelFilter,
      dateRange,
      sortBy,
      sortOrder,
    ],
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
        ordersApi.getOrders(listQs),
        ordersApi.getOrderStats(statsQs.toString()),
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
  }, [
    routeOrderId,
    debouncedSearch,
    statusFilter,
    paymentFilter,
    channelFilter,
    datePreset,
    page,
    setSearchParams,
  ]);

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
      const res = await ordersApi.getOrder(id);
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
      const res = await ordersApi.updateOrderStatus(selectedOrder.id, {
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
      const res = await ordersApi.getOrderInvoice(orderId);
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
      const blob = await ordersApi.exportCsv(qs.toString());
      saveFile(blob, `hopkid-orders-${new Date().toISOString().slice(0, 10)}.csv`);
      showToast('success', 'Orders CSV exported.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to export orders');
    }
  };

  const selectedCount = useMemo(
    () => Object.values(selectedIds).filter(Boolean).length,
    [selectedIds],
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
              onChange={(e) => setSelectedIds((prev) => ({ ...prev, [id]: e.target.checked }))}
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
        id: 'assignedStore',
        header: 'Assigned Store / Branch',
        cell: (info) => {
          const w = info.row.original.warehouse;
          if (!w?.name) {
            return (
              <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                Unassigned
              </span>
            );
          }
          return (
            <div className="min-w-[140px]">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                <RiStore2Line className="h-3.5 w-3.5 shrink-0 text-brand" />
                {w.name}
              </span>
              {w.code && <p className="text-[11px] font-mono text-ink-muted">{w.code}</p>}
            </div>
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
              {canUpdate && !['CANCELLED', 'DELIVERED', 'REFUNDED', 'RETURNED'].includes(row.status) && (
                <button
                  type="button"
                  onClick={() => void openAssignDrawer(row)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-dark whitespace-nowrap"
                >
                  <RiStore2Line className="h-3.5 w-3.5" />
                  {row.warehouse?.id ? 'Reassign' : 'Assign Store'}
                </button>
              )}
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
    [orders, selectedIds, openOrderDetail, openAssignDrawer, canUpdate],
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
    <div className="w-full max-w-full min-w-0 space-y-4 sm:space-y-5 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">Orders Management</h1>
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
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {statCards.map((c) => (
          <div key={c.label} className="min-w-0 rounded-2xl border border-line bg-white p-3.5 sm:p-4">
            <p className="text-[10.5px] sm:text-[11px] font-semibold tracking-wider text-ink-muted uppercase truncate">
              {c.label}
            </p>
            <p className={`mt-1 font-brand text-lg sm:text-xl xl:text-2xl font-bold break-words ${c.cls}`}>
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
        <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-2 pt-1 pb-1">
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
      {error ? (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-xs font-semibold text-rose-700 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <RiErrorWarningLine className="h-5 w-5 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-700"
          >
            <RiRefreshLine className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet TanStack Table */}
          <OrderTable
            table={table}
            toggleSort={toggleSort}
            sortBy={sortBy}
            sortOrder={sortOrder}
            loading={loading}
            orders={orders}
          />

          {/* Mobile / Tablet Responsive Cards (< 1024px) */}
          <OrderCards
            loading={loading}
            orders={orders}
            openOrderDetail={openOrderDetail}
            openAssignDrawer={openAssignDrawer}
            onViewInvoice={handleViewInvoice}
            canUpdate={canUpdate}
          />

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs text-ink-muted sm:flex-row">
        <span>
          Page <strong className="text-ink">{meta.page}</strong> of{' '}
          <strong className="text-ink">{meta.totalPages}</strong> ({meta.total.toLocaleString()}{' '}
          orders)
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
        </>
      )}

      {/* Right-Side Order Detail Drawer */}
      {selectedOrder && (
        <OrderDetailDrawer
          selectedOrder={selectedOrder}
          invoiceLoading={invoiceLoading}
          handleViewInvoice={handleViewInvoice}
          closeDetailDrawer={closeDetailDrawer}
          detailLoading={detailLoading}
          canUpdate={canUpdate}
          handleStatusUpdate={handleStatusUpdate}
          nextStatus={nextStatus}
          setNextStatus={setNextStatus}
          statusNote={statusNote}
          setStatusNote={setStatusNote}
          internalNotes={internalNotes}
          setInternalNotes={setInternalNotes}
          updatingStatus={updatingStatus}
        />
      )}

      {/* Invoice View & Print Modal */}
      {invoiceModal && (
        <InvoiceDialog invoiceModal={invoiceModal} setInvoiceModal={setInvoiceModal} />
      )}

      {/* Assign Store Right-Side Drawer */}
      {assignOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          onClick={() => !assignSaving && setAssignOrder(null)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-brand text-lg font-extrabold text-ink">
                  {assignOrder.warehouse?.id ? 'Reassign Store' : 'Assign Store'}
                </h2>
                <p className="text-xs font-mono font-semibold text-brand-dark">
                  {assignOrder.orderNumber}
                </p>
              </div>
              <button
                type="button"
                disabled={assignSaving}
                onClick={() => setAssignOrder(null)}
                className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-surface"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAssign} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
                <div className="space-y-1.5 rounded-2xl border border-line bg-surface p-4">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Customer</span>
                    <span className="font-bold text-ink">
                      {assignOrder.customer?.fullName || 'Guest Checkout'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Mobile</span>
                    <span className="font-semibold text-ink">
                      {assignOrder.customer?.phone || '—'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-muted shrink-0">Delivery Address</span>
                    <span className="text-right font-medium text-ink">
                      {[
                        assignOrder.shippingAddress?.line1,
                        assignOrder.shippingAddress?.city,
                        assignOrder.shippingAddress?.state,
                        assignOrder.shippingAddress?.postalCode,
                      ]
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2">
                    <span className="text-ink-muted">Order Total</span>
                    <span className="font-extrabold text-brand-dark">
                      {formatCurrency(assignOrder.grandTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Current Branch</span>
                    <span className="font-semibold text-ink">
                      {assignOrder.warehouse?.name
                        ? `${assignOrder.warehouse.name}${assignOrder.warehouse.code ? ` (${assignOrder.warehouse.code})` : ''}`
                        : 'Unassigned'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-bold text-ink">
                    Select Active POS Branch *
                  </label>
                  <select
                    required
                    value={assignBranchId}
                    onChange={(e) => setAssignBranchId(e.target.value)}
                    disabled={assignBranchesLoading}
                    className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink focus:border-brand focus:outline-none"
                  >
                    <option value="">
                      {assignBranchesLoading
                        ? 'Loading active branches...'
                        : assignBranches.length === 0
                        ? 'No POS-enabled branches found'
                        : 'Choose a store/branch...'}
                    </option>
                    {assignBranches.map((b) => (
                      <option key={b.id} value={String(b.id)}>
                        {b.name} ({b.code}){b.city ? ` — ${b.city}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-bold text-ink">
                    Assignment / Reassignment Note (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={assignReason}
                    onChange={(e) => setAssignReason(e.target.value)}
                    placeholder="Reason for assigning or reassigning this order..."
                    className="w-full rounded-xl border border-line px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3.5">
                <button
                  type="button"
                  disabled={assignSaving}
                  onClick={() => setAssignOrder(null)}
                  className="cursor-pointer rounded-xl border border-line px-4 py-2 text-xs font-bold text-ink hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!assignBranchId || assignSaving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50"
                >
                  <RiCheckLine className="h-4 w-4" />
                  {assignSaving ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
