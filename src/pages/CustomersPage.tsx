import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RiAwardLine,
  RiCheckLine,
  RiDownload2Line,
  RiErrorWarningLine,
  RiEyeLine,
  RiGroupLine,
  RiLoader4Line,
  RiMoneyRupeeCircleLine,
  RiRefreshLine,
  RiRepeatLine,
  RiSearchLine,
  RiShoppingBag3Line,
  RiUserFollowLine,
  RiUserForbidLine,
  RiUserAddLine,
} from '@remixicon/react';
import { customersApi } from '../services/customers.api';
import { CustomerProfileDrawer } from '../components/customers/CustomerProfileDrawer';

const downloadCsv = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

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
      const csv = await customersApi.downloadExportCsv({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        customerType: typeFilter || undefined,
        registrationStartDate: regStartDate || undefined,
        sortBy,
      });
      downloadCsv(csv, 'hopkid-customers.csv');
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
      await customersApi.updateStatus(statusTarget.id, nextActive, statusReason.trim() || undefined);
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
      { label: 'Total Customers', value: stats?.totalCustomers ?? 0, icon: RiGroupLine, tone: 'text-brand bg-mint' },
      { label: 'Active Customers', value: stats?.activeCustomers ?? 0, icon: RiUserFollowLine, tone: 'text-emerald-700 bg-emerald-50' },
      { label: 'New Customers (30d)', value: stats?.newCustomers ?? 0, icon: RiUserAddLine, tone: 'text-sky-700 bg-sky-50' },
      { label: 'Repeat Customers', value: stats?.repeatCustomers ?? 0, icon: RiRepeatLine, tone: 'text-indigo-700 bg-indigo-50' },
      { label: 'Inactive Customers', value: stats?.inactiveCustomers ?? 0, icon: RiUserForbidLine, tone: 'text-rose-700 bg-rose-50' },
      { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: RiShoppingBag3Line, tone: 'text-amber-700 bg-amber-50' },
      {
        label: 'Customer Revenue',
        value: `₹${Number(stats?.totalCustomerRevenue ?? 0).toLocaleString('en-IN')}`,
        icon: RiMoneyRupeeCircleLine,
        tone: 'text-brand-dark bg-mint',
      },
    ],
    [stats]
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
            <div key={card.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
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
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs md:grid-cols-12">
        <div className="relative md:col-span-4">
          <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone, customer ID..."
            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
          />
        </div>
        <div className="md:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
          >
            <option value="">All Segments</option>
            <option value="NEW">New Customers (30d)</option>
            <option value="REPEAT">Repeat Customers</option>
            <option value="WITH_ORDERS">With Orders</option>
            <option value="WITHOUT_ORDERS">Without Orders</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <input
            type="date"
            value={regStartDate}
            onChange={(e) => {
              setRegStartDate(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium"
          />
        </div>
        <div className="md:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
          >
            <option value="newest">Newest Customers</option>
            <option value="oldest">Oldest Customers</option>
            <option value="highest_spending">Highest Spending</option>
            <option value="most_orders">Most Orders</option>
            <option value="most_loyalty">Most Loyalty Points</option>
            <option value="recently_active">Recently Active</option>
          </select>
        </div>
      </div>

      {/* Desktop & Tablet Directory Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone & Email</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
                <th className="px-4 py-3">Loyalty</th>
                <th className="px-4 py-3">Last Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center">
                    <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-ink-muted">
                    No customers match the current filters.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-surface">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-xs font-extrabold text-brand-dark">
                          {(c.fullName || 'C').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-ink">{c.fullName}</div>
                          <div className="font-mono text-[10px] text-ink-muted">{c.customerCode || c.id.slice(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{c.phone}</div>
                      <div className="text-[11px] text-ink-muted">{c.email || '—'}</div>
                    </td>
                    <td className="px-4 py-3 font-extrabold text-ink">{c.totalOrders ?? 0}</td>
                    <td className="px-4 py-3 font-extrabold text-brand-dark">
                      ₹{Number(c.totalSpent || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 font-bold text-amber-700">
                        <RiAwardLine className="h-3.5 w-3.5" />
                        {c.loyaltyPoints ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          c.isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
                        }`}
                      >
                        {c.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTab('OVERVIEW');
                            setSelectedId(c.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 font-bold text-ink hover:bg-mint"
                        >
                          <RiEyeLine className="h-3.5 w-3.5" />
                          <span>Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTab('ORDERS');
                            setSelectedId(c.id);
                          }}
                          className="rounded-lg border border-line px-2.5 py-1 font-bold text-ink-muted hover:bg-surface"
                        >
                          Orders
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStatusTarget(c);
                            setStatusReason('');
                          }}
                          className={`rounded-lg border px-2.5 py-1 font-bold ${
                            c.isActive
                              ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {c.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center">
            <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
          </div>
        ) : customers.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-ink-muted">
            No customers found.
          </div>
        ) : (
          customers.map((c) => (
            <div key={c.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-ink">{c.fullName}</div>
                  <div className="text-[11px] text-ink-muted">{c.phone} {c.email ? `· ${c.email}` : ''}</div>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    c.isActive ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'
                  }`}
                >
                  {c.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-surface p-2.5 text-center">
                <div>
                  <div className="text-[10px] text-ink-muted">Orders</div>
                  <div className="font-extrabold text-ink">{c.totalOrders ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] text-ink-muted">Spent</div>
                  <div className="font-extrabold text-brand-dark">₹{Number(c.totalSpent || 0).toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div className="text-[10px] text-ink-muted">Loyalty</div>
                  <div className="font-extrabold text-amber-600">{c.loyaltyPoints ?? 0}</div>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTab('OVERVIEW');
                    setSelectedId(c.id);
                  }}
                  className="flex-1 rounded-xl bg-brand py-2 font-bold text-white"
                >
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusTarget(c);
                    setStatusReason('');
                  }}
                  className="rounded-xl border border-line px-3 py-2 font-bold text-ink-muted"
                >
                  {c.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs shadow-2xs sm:flex-row">
        <div className="text-ink-muted">
          Showing page <span className="font-bold text-ink">{meta.page}</span> of{' '}
          <span className="font-bold text-ink">{meta.totalPages || 1}</span> ({meta.total} customers)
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
          <form onSubmit={handleStatusSubmit} className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 text-xs shadow-2xl">
            <h3 className="text-base font-extrabold text-ink">
              {statusTarget.isActive ? 'Deactivate Customer Account' : 'Activate Customer Account'}
            </h3>
            <p className="text-ink-muted">
              Customer: <span className="font-bold text-ink">{statusTarget.fullName}</span> ({statusTarget.phone})
            </p>
            {statusTarget.isActive && (
              <div>
                <label className="mb-1 block font-semibold text-ink">Reason for deactivation *</label>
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
                  statusTarget.isActive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-brand hover:bg-brand-dark'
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
