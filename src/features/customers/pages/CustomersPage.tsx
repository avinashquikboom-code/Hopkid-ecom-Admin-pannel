import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RiCheckLine,
  RiDownload2Line,
  RiErrorWarningLine,
  RiGroupLine,
  RiMoneyRupeeCircleLine,
  RiRefreshLine,
  RiRepeatLine,
  RiShoppingBag3Line,
  RiUserFollowLine,
  RiUserForbidLine,
  RiUserAddLine,
} from '@remixicon/react';
import { customersApi } from '../api/customers.api';
import { CustomerProfileDrawer } from '../components/CustomerProfileDrawer';
import { saveFile } from '@/shared/lib/download';
import { CustomerFilters } from '../components/CustomerFilters';
import { CustomerTable } from '../components/CustomerTable';
import { CustomerCards } from '../components/CustomerCards';

export const CustomersPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [customers, setCustomers] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [regStartDate, setRegStartDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'OVERVIEW' | 'ORDERS'>('OVERVIEW');

  const [statusTarget, setStatusTarget] = useState<any | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [statusSubmitting, setStatusSubmitting] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await customersApi.stats();
      setStats(res.data || null);
    } catch {
      // handled in main list
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customersApi.list({
        page,
        limit,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        customerType: typeFilter || undefined,
        registrationStartDate: regStartDate || undefined,
        sortBy,
      });
      setCustomers(res.data || []);
      if (res.meta) setMeta(res.meta as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, typeFilter, regStartDate, sortBy]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const handleRefresh = async () => {
    await Promise.all([loadStats(), loadCustomers()]);
    showToast('Customer directory refreshed');
  };

  const handleExport = async () => {
    try {
      const csv = await customersApi.exportCsv({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        customerType: typeFilter || undefined,
        registrationStartDate: regStartDate || undefined,
        sortBy,
      });
      saveFile(csv, 'hopkid-customers.csv');
      showToast('Customers exported to CSV');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    if (!nextActive && !statusReason.trim()) {
      setError('Reason is required when deactivating a customer account.');
      return;
    }
    setStatusSubmitting(true);
    setError(null);
    try {
      await customersApi.updateStatus(
        statusTarget.id,
        nextActive,
        statusReason.trim() || undefined,
      );
      setStatusTarget(null);
      setStatusReason('');
      await Promise.all([loadCustomers(), loadStats()]);
      showToast(`Customer ${nextActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setStatusSubmitting(false);
    }
  };

  const statCards = useMemo(
    () => [
      {
        label: 'Total Customers',
        value: stats?.totalCustomers ?? 0,
        icon: RiGroupLine,
        tone: 'text-brand bg-mint',
      },
      {
        label: 'Active Customers',
        value: stats?.activeCustomers ?? 0,
        icon: RiUserFollowLine,
        tone: 'text-emerald-700 bg-emerald-50',
      },
      {
        label: 'New Customers (30d)',
        value: stats?.newCustomers ?? 0,
        icon: RiUserAddLine,
        tone: 'text-sky-700 bg-sky-50',
      },
      {
        label: 'Repeat Customers',
        value: stats?.repeatCustomers ?? 0,
        icon: RiRepeatLine,
        tone: 'text-indigo-700 bg-indigo-50',
      },
      {
        label: 'Inactive Customers',
        value: stats?.inactiveCustomers ?? 0,
        icon: RiUserForbidLine,
        tone: 'text-rose-700 bg-rose-50',
      },
      {
        label: 'Total Orders',
        value: stats?.totalOrders ?? 0,
        icon: RiShoppingBag3Line,
        tone: 'text-amber-700 bg-amber-50',
      },
      {
        label: 'Customer Revenue',
        value: `₹${Number(stats?.totalCustomerRevenue ?? 0).toLocaleString('en-IN')}`,
        icon: RiMoneyRupeeCircleLine,
        tone: 'text-brand-dark bg-mint',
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
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Customer Management</h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Manage customer profiles, addresses, purchases, orders and loyalty activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface"
          >
            <RiDownload2Line className="h-4 w-4 text-brand" />
            <span>Export Customers</span>
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2.5 font-bold text-white hover:bg-brand-dark"
          >
            <RiRefreshLine className="h-4 w-4" />
            <span>Refresh</span>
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
              <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.tone}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="mt-2.5 text-xl font-extrabold text-ink">
                {statsLoading ? (
                  <span className="inline-block h-6 w-12 animate-pulse rounded bg-slate-100" />
                ) : typeof card.value === 'number' ? (
                  card.value.toLocaleString('en-IN')
                ) : (
                  card.value
                )}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-ink-muted">{card.label}</div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filters */}
      <CustomerFilters
        search={search}
        setSearch={setSearch}
        setPage={setPage}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        regStartDate={regStartDate}
        setRegStartDate={setRegStartDate}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      {/* Desktop & Tablet Directory Table */}
      <CustomerTable
        loading={loading}
        customers={customers}
        setSelectedTab={setSelectedTab}
        setSelectedId={setSelectedId}
        setStatusTarget={setStatusTarget}
        setStatusReason={setStatusReason}
      />

      {/* Mobile Card View */}
      <CustomerCards
        loading={loading}
        customers={customers}
        setSelectedTab={setSelectedTab}
        setSelectedId={setSelectedId}
        setStatusTarget={setStatusTarget}
        setStatusReason={setStatusReason}
      />

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs shadow-2xs sm:flex-row">
        <div className="text-ink-muted">
          Showing page <span className="font-bold text-ink">{meta.page}</span> of{' '}
          <span className="font-bold text-ink">{meta.totalPages || 1}</span> ({meta.total}{' '}
          customers)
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
            disabled={page >= (meta.totalPages || 1)}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-line px-3 py-1.5 font-bold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Customer 360 Profile Drawer */}
      <CustomerProfileDrawer
        customerId={selectedId}
        initialTab={selectedTab}
        onClose={() => setSelectedId(null)}
        onUpdated={async () => {
          await Promise.all([loadCustomers(), loadStats()]);
        }}
      />

      {/* Status Confirmation Modal */}
      {statusTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleStatusSubmit}
            className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 text-xs shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-ink">
              {statusTarget.isActive ? 'Deactivate Customer Account' : 'Activate Customer Account'}
            </h3>
            <p className="text-ink-muted">
              Customer: <span className="font-bold text-ink">{statusTarget.fullName}</span> (
              {statusTarget.phone})
            </p>
            {statusTarget.isActive && (
              <div>
                <label className="mb-1 block font-semibold text-ink">
                  Reason for deactivation *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Enter reason (recorded in audit logs)..."
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                />
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusTarget(null)}
                className="flex-1 rounded-xl border border-line py-2.5 font-bold text-ink-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={statusSubmitting}
                className={`flex-1 rounded-xl py-2.5 font-bold text-white ${
                  statusTarget.isActive
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-brand hover:bg-brand-dark'
                }`}
              >
                {statusSubmitting ? 'Saving...' : statusTarget.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
