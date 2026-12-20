import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  RiFileList3Line,
  RiDownload2Line,
  RiSearchLine,
  RiRefreshLine,
  RiEyeLine,
  RiCloseLine,
  RiArrowUpSLine,
  RiArrowDownSLine,
  RiShieldKeyholeLine,
  RiErrorWarningLine,
  RiCheckLine,
  RiPulseLine,
  RiLoginBoxLine,
  RiAddCircleLine,
  RiEditLine,
  RiDeleteBin6Line,
  RiFilterOffLine,
  RiFilter3Line,
} from '@remixicon/react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { getAccessToken } from '../services/apiClient';
import { useAdminAuth } from '../context/AuthContext';

interface AuditLogRow {
  id: string;
  actorUserId?: string | null;
  actorNameSnapshot?: string | null;
  actorEmailSnapshot?: string | null;
  actorRoleSnapshot?: string | null;
  action: string;
  module: string;
  entityType?: string | null;
  entityId?: string | null;
  description?: string | null;
  beforeData?: Record<string, any> | null;
  afterData?: Record<string, any> | null;
  metadata?: Record<string, any>;
  ipAddress?: string | null;
  userAgent?: string | null;
  requestMethod?: string | null;
  apiRoute?: string | null;
  requestId?: string | null;
  status: 'SUCCESS' | 'FAILURE';
  errorCode?: string | null;
  createdAt: string;
}

type DatePreset = 'today' | 'yesterday' | '7d' | '30d' | 'all' | 'custom';

const columnHelper = createColumnHelper<AuditLogRow>();

const computeDateRange = (preset: DatePreset, customStart: string, customEnd: string) => {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  if (preset === 'today') {
    return { startDate: startOfDay(now).toISOString(), endDate: endOfDay(now).toISOString() };
  }
  if (preset === 'yesterday') {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    return { startDate: startOfDay(y).toISOString(), endDate: endOfDay(y).toISOString() };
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

const getActionBadgeStyle = (action: string) => {
  const upper = action.toUpperCase();
  if (upper.includes('DELETE') || upper.includes('ARCHIVE') || upper.includes('RESET_EXECUTED') || upper.includes('REVOKED')) {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  if (upper.includes('CREATE') || upper.includes('SUCCESS')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (upper.includes('UPDATE') || upper.includes('CHANGED') || upper.includes('CONFIGURED') || upper.includes('ADJUSTED')) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  if (upper.includes('LOGIN') || upper.includes('LOGOUT') || upper.includes('PASSWORD')) {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

export const AuditLogsPage: React.FC = () => {
  const { hasPermission } = useAdminAuth();
  const canExport = hasPermission('audit_logs.export');

  const [rows, setRows] = useState<AuditLogRow[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [stats, setStats] = useState({
    totalActivities: 0,
    userLogins: 0,
    createOperations: 0,
    updateOperations: 0,
    deleteOperations: 0,
    securityEvents: 0,
    failedOperations: 0,
  });
  const [filterOptions, setFilterOptions] = useState<{
    modules: string[];
    actions: string[];
    statuses: string[];
    users: { id: string; name: string; email: string }[];
  }>({
    modules: [],
    actions: [],
    statuses: ['SUCCESS', 'FAILURE'],
    users: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);

  // Filters & Pagination
  const [preset, setPreset] = useState<DatePreset>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<10 | 20 | 50 | 100>(20);
  const [sortBy, setSortBy] = useState<'createdAt' | 'module' | 'action' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Detail drawer
  const [selectedLog, setSelectedLog] = useState<AuditLogRow | null>(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Escape key closes drawer
  useEffect(() => {
    if (!selectedLog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedLog(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLog]);

  const dateRange = useMemo(
    () => computeDateRange(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  // Load dynamic filter options from backend
  useEffect(() => {
    ecommerceAdminApi
      .getAuditLogFilters()
      .then((res) => {
        if (res?.data) {
          setFilterOptions({
            modules: res.data.modules || [],
            actions: res.data.actions || [],
            statuses: res.data.statuses || ['SUCCESS', 'FAILURE'],
            users: res.data.users || [],
          });
        }
      })
      .catch(() => {
        // fallback silently
      });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, statsRes] = await Promise.all([
        ecommerceAdminApi.getAuditLogs({
          page,
          limit,
          search: debouncedSearch || undefined,
          module: moduleFilter || undefined,
          action: actionFilter || undefined,
          status: statusFilter || undefined,
          userId: userFilter || undefined,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          sortBy,
          sortOrder,
        }),
        ecommerceAdminApi.getAuditLogStats({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        }),
      ]);

      setRows(listRes.data || []);
      if (listRes.meta) setMeta(listRes.meta);
      if (statsRes.data) setStats(statsRes.data);
      setLastRefreshedAt(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    debouncedSearch,
    moduleFilter,
    actionFilter,
    statusFilter,
    userFilter,
    dateRange,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleClearFilters = () => {
    setPreset('30d');
    setCustomStart('');
    setCustomEnd('');
    setSearchInput('');
    setDebouncedSearch('');
    setModuleFilter('');
    setActionFilter('');
    setStatusFilter('');
    setUserFilter('');
    setPage(1);
  };

  const openDetail = useCallback(async (row: AuditLogRow) => {
    setSelectedLog(row);
    try {
      const res = await ecommerceAdminApi.getAuditLogDetail(row.id);
      if (res.data) setSelectedLog(res.data);
    } catch {
      // keep loaded row
    }
  }, []);

  const handleExportCsv = async () => {
    if (!canExport) return;
    setExporting(true);
    try {
      const url = ecommerceAdminApi.getAuditLogExportUrl({
        search: debouncedSearch || undefined,
        module: moduleFilter || undefined,
        action: actionFilter || undefined,
        status: statusFilter || undefined,
        userId: userFilter || undefined,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });
      const token = getAccessToken();
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `hopkid-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const toggleSort = (field: 'createdAt' | 'module' | 'action' | 'status') => {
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
      columnHelper.accessor('actorNameSnapshot', {
        header: 'User',
        cell: (info) => {
          const row = info.row.original;
          return (
            <div className="min-w-[150px]">
              <p className="text-xs font-semibold text-ink">
                {row.actorNameSnapshot || 'System'}
              </p>
              <p className="text-[11px] text-ink-muted">
                {row.actorEmailSnapshot || row.actorRoleSnapshot || 'Automated'}
              </p>
            </div>
          );
        },
      }),
      columnHelper.accessor('action', {
        header: 'Action',
        cell: (info) => (
          <span
            className={`inline-flex rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${getActionBadgeStyle(
              info.getValue()
            )}`}
          >
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('module', {
        header: 'Module',
        cell: (info) => (
          <span className="inline-flex rounded-lg bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('description', {
        header: 'Description',
        cell: (info) => (
          <span className="line-clamp-2 max-w-[260px] text-xs text-ink-muted">
            {info.getValue() || '—'}
          </span>
        ),
      }),
      columnHelper.accessor('entityType', {
        header: 'Target',
        cell: (info) => {
          const row = info.row.original;
          if (!row.entityType && !row.entityId) {
            return <span className="text-xs text-[#94A3B8]">—</span>;
          }
          return (
            <div className="text-xs">
              <span className="font-semibold text-ink">{row.entityType || 'Entity'}</span>
              {row.entityId && (
                <p className="font-mono text-[11px] text-ink-muted">
                  {row.entityId.length > 14 ? `${row.entityId.slice(0, 12)}…` : row.entityId}
                </p>
              )}
            </div>
          );
        },
      }),
      columnHelper.accessor('ipAddress', {
        header: 'IP Address',
        cell: (info) => (
          <span className="font-mono text-xs text-ink-muted">{info.getValue() || '—'}</span>
        ),
      }),
      columnHelper.accessor('createdAt', {
        header: 'Date & Time',
        cell: (info) => (
          <span className="whitespace-nowrap text-xs text-ink-muted">
            {new Date(info.getValue()).toLocaleString()}
          </span>
        ),
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const s = info.getValue();
          return (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                s === 'SUCCESS'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {s === 'SUCCESS' ? (
                <RiCheckLine className="h-3 w-3" />
              ) : (
                <RiErrorWarningLine className="h-3 w-3" />
              )}
              {s}
            </span>
          );
        },
      }),
      columnHelper.display({
        id: 'details',
        header: 'Details',
        cell: (info) => (
          <button
            type="button"
            onClick={() => void openDetail(info.row.original)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            <RiEyeLine className="h-3.5 w-3.5" />
            View
          </button>
        ),
      }),
    ],
    [openDetail]
  );

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  const diffEntries = useMemo(() => {
    if (!selectedLog) return [];
    const before = selectedLog.beforeData || {};
    const after = selectedLog.afterData || {};
    const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));
    return keys.map((key) => ({
      field: key,
      before: before[key],
      after: after[key],
    }));
  }, [selectedLog]);

  const kpiCards = [
    {
      label: 'Total Activities',
      value: stats.totalActivities,
      icon: RiPulseLine,
      iconBg: 'bg-brand/10 text-brand',
      valueCls: 'text-ink',
    },
    {
      label: 'User Logins',
      value: stats.userLogins,
      icon: RiLoginBoxLine,
      iconBg: 'bg-sky-50 text-sky-600',
      valueCls: 'text-sky-700',
    },
    {
      label: 'Create Operations',
      value: stats.createOperations,
      icon: RiAddCircleLine,
      iconBg: 'bg-emerald-50 text-emerald-600',
      valueCls: 'text-emerald-700',
    },
    {
      label: 'Update Operations',
      value: stats.updateOperations,
      icon: RiEditLine,
      iconBg: 'bg-amber-50 text-amber-600',
      valueCls: 'text-amber-700',
    },
    {
      label: 'Delete Operations',
      value: stats.deleteOperations,
      icon: RiDeleteBin6Line,
      iconBg: 'bg-rose-50 text-rose-600',
      valueCls: 'text-rose-700',
    },
    {
      label: 'Security Events',
      value: stats.securityEvents,
      icon: RiShieldKeyholeLine,
      iconBg: 'bg-indigo-50 text-indigo-600',
      valueCls: 'text-indigo-700',
    },
    {
      label: 'Failed Operations',
      value: stats.failedOperations,
      icon: RiErrorWarningLine,
      iconBg: 'bg-red-50 text-red-600',
      valueCls: 'text-red-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Audit Logs
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Monitor and review all system activities across Hopkid.
          </p>
          {lastRefreshedAt && (
            <p className="mt-1 text-[11px] font-medium text-[#94A3B8]">
              Last refreshed: {lastRefreshedAt.toLocaleTimeString()}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:bg-surface disabled:opacity-50"
          >
            <RiRefreshLine className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {canExport && (
            <button
              type="button"
              onClick={() => void handleExportCsv()}
              disabled={exporting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:opacity-50"
            >
              <RiDownload2Line className="h-4 w-4" />
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
          )}
        </div>
      </div>

      {/* 7 Statistics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-line bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                  {card.label}
                </span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              {loading ? (
                <div className="mt-2 h-7 w-14 animate-pulse rounded bg-slate-100" />
              ) : (
                <p className={`mt-2 font-brand text-2xl font-bold ${card.valueCls}`}>
                  {Number(card.value || 0).toLocaleString()}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Activity Filters */}
      <div className="space-y-3 rounded-2xl border border-line bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'today' as const, label: 'Today' },
              { id: 'yesterday' as const, label: 'Yesterday' },
              { id: '7d' as const, label: 'Last 7 Days' },
              { id: '30d' as const, label: 'Last 30 Days' },
              { id: 'all' as const, label: 'All Time' },
              { id: 'custom' as const, label: 'Custom Range' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p.id);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  preset === p.id
                    ? 'bg-brand text-white'
                    : 'bg-[#F4F6F8] text-ink-muted hover:bg-line'
                }`}
              >
                {p.label}
              </button>
            ))}

            {preset === 'custom' && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => {
                    setCustomStart(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-line px-2.5 py-1 text-xs text-ink"
                />
                <span className="text-xs text-ink-muted">to</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => {
                    setCustomEnd(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-line px-2.5 py-1 text-xs text-ink"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted hover:bg-surface"
            >
              <RiFilterOffLine className="h-3.5 w-3.5" />
              Clear Filters
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              <RiFilter3Line className="h-3.5 w-3.5" />
              Apply
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-1">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search user, ID, IP, target..."
              className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-xs font-medium text-ink focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All Modules</option>
            {filterOptions.modules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All Actions</option>
            {filterOptions.actions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <select
            value={userFilter}
            onChange={(e) => {
              setUserFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All Users</option>
            {filterOptions.users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} {u.email ? `(${u.email})` : ''}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All Statuses</option>
            {filterOptions.statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadData()}
            className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1 text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Desktop / Tablet TanStack Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr
                  key={hg.id}
                  className="border-b border-line bg-surface text-[11px] font-bold tracking-wider text-ink-muted uppercase"
                >
                  {hg.headers.map((header) => {
                    const colId = header.column.id;
                    const sortable = ['createdAt', 'module', 'action', 'status'].includes(colId);
                    return (
                      <th key={header.id} className="px-4 py-3">
                        {sortable ? (
                          <button
                            type="button"
                            onClick={() => toggleSort(colId as any)}
                            className="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {sortBy === colId &&
                              (sortOrder === 'asc' ? (
                                <RiArrowUpSLine className="h-3.5 w-3.5 text-brand" />
                              ) : (
                                <RiArrowDownSLine className="h-3.5 w-3.5 text-brand" />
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
            <tbody className="divide-y divide-[#F1F5F9]">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="px-4 py-4">
                      <div className="h-4 w-full rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <RiFileList3Line className="mx-auto h-10 w-10 text-[#94A3B8]" />
                    <p className="mt-2 font-brand text-base font-bold text-ink">
                      No audit logs found
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Try adjusting your date range, user, module, or search filters.
                    </p>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-brand/5">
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
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-ink-muted">
            No audit events found.
          </div>
        ) : (
          rows.map((row) => (
            <div key={row.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-brand">{row.module}</span>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-ink">
                    {row.action}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    row.status === 'SUCCESS'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {row.status}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">{row.description || '—'}</p>
              <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-[11px] text-ink-muted">
                <span>{row.actorNameSnapshot || 'System'}</span>
                <button
                  type="button"
                  onClick={() => void openDetail(row)}
                  className="font-semibold text-brand"
                >
                  View Details →
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Server-side Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs text-ink-muted sm:flex-row">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Page <strong className="text-ink">{meta.page}</strong> of{' '}
            <strong className="text-ink">{meta.totalPages}</strong> (
            {meta.total.toLocaleString()} records)
          </span>
          <label className="inline-flex items-center gap-1.5">
            <span>Rows:</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value) as 10 | 20 | 50 | 100);
                setPage(1);
              }}
              className="rounded-lg border border-line bg-surface px-2 py-1 font-semibold text-ink"
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer rounded-lg border border-line px-3 py-1.5 font-semibold text-ink hover:bg-surface disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            className="cursor-pointer rounded-lg border border-line px-3 py-1.5 font-semibold text-ink hover:bg-surface disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Right-Side Details Drawer */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-brand text-xl font-bold text-ink">
                  Audit Event Details
                </h2>
                <p className="font-mono text-xs text-ink-muted">{selectedLog.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close drawer"
                className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F1F5F9]"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4">
                <div>
                  <span className="text-ink-muted">Timestamp</span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {new Date(selectedLog.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-ink-muted">Status</span>
                  <p className="mt-0.5 font-bold text-ink">
                    {selectedLog.status}
                    {selectedLog.errorCode ? ` (${selectedLog.errorCode})` : ''}
                  </p>
                </div>
                <div>
                  <span className="text-ink-muted">User Name &amp; Email</span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {selectedLog.actorNameSnapshot || 'System'}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {selectedLog.actorEmailSnapshot || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-ink-muted">User ID &amp; Role</span>
                  <p className="mt-0.5 font-mono text-[11px] text-ink">
                    {selectedLog.actorUserId || 'System'}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {selectedLog.actorRoleSnapshot || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-ink-muted">Module &amp; Action</span>
                  <p className="mt-0.5 font-semibold text-brand">{selectedLog.module}</p>
                  <p className="font-mono text-[11px] text-ink">{selectedLog.action}</p>
                </div>
                <div>
                  <span className="text-ink-muted">Target Entity &amp; ID</span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {selectedLog.entityType || '—'}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted">
                    {selectedLog.entityId || '—'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 font-bold tracking-wider text-ink-muted uppercase">
                  Description
                </h3>
                <p className="rounded-xl border border-line bg-white p-3 text-sm text-ink">
                  {selectedLog.description || '—'}
                </p>
              </div>

              <div className="rounded-xl border border-line bg-surface p-4">
                <h3 className="mb-2 flex items-center gap-1.5 font-bold tracking-wider text-ink-muted uppercase">
                  <RiShieldKeyholeLine className="h-3.5 w-3.5" />
                  Request &amp; Network Context
                </h3>
                <div className="space-y-1.5 font-mono text-[11px] text-ink">
                  <div>
                    <span className="text-ink-muted">Route: </span>
                    {selectedLog.requestMethod || '—'} {selectedLog.apiRoute || '—'}
                  </div>
                  <div>
                    <span className="text-ink-muted">IP Address: </span>
                    {selectedLog.ipAddress || '—'}
                  </div>
                  <div>
                    <span className="text-ink-muted">Request ID: </span>
                    {selectedLog.requestId || '—'}
                  </div>
                  <div className="break-all">
                    <span className="text-ink-muted">User Agent: </span>
                    {selectedLog.userAgent || '—'}
                  </div>
                </div>
              </div>

              {diffEntries.length > 0 && (
                <div>
                  <h3 className="mb-2 font-bold tracking-wider text-ink-muted uppercase">
                    Change Comparison (Before → After)
                  </h3>
                  <div className="overflow-hidden rounded-xl border border-line">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-line bg-surface text-[11px] font-semibold text-ink-muted uppercase">
                          <th className="px-3 py-2">Field</th>
                          <th className="px-3 py-2">Before</th>
                          <th className="px-3 py-2">After</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9]">
                        {diffEntries.map((d) => (
                          <tr key={d.field}>
                            <td className="px-3 py-2 font-mono font-semibold text-ink">
                              {d.field}
                            </td>
                            <td className="px-3 py-2 text-rose-700">
                              {d.before === undefined ? '—' : JSON.stringify(d.before)}
                            </td>
                            <td className="px-3 py-2 text-emerald-700">
                              {d.after === undefined ? '—' : JSON.stringify(d.after)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <div>
                  <h3 className="mb-1.5 font-bold tracking-wider text-ink-muted uppercase">
                    Additional Metadata
                  </h3>
                  <pre className="overflow-x-auto rounded-xl border border-line bg-surface p-3 text-[11px] text-ink">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
