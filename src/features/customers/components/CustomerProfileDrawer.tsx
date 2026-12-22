import React, { useCallback, useEffect, useState } from 'react';
import {
  RiAwardLine,
  RiCheckLine,
  RiCloseLine,
  RiEditLine,
  RiHistoryLine,
  RiLoader4Line,
  RiMapPinLine,
  RiShoppingBag3Line,
  RiUserLine,
} from '@remixicon/react';
import { customersApi } from '../api/customers.api';

type ProfileTab = 'OVERVIEW' | 'ADDRESSES' | 'ORDERS' | 'PURCHASES' | 'LOYALTY' | 'ACTIVITY';

const TABS: Array<{
  key: ProfileTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'OVERVIEW', label: 'Overview', icon: RiUserLine },
  { key: 'ADDRESSES', label: 'Addresses', icon: RiMapPinLine },
  { key: 'ORDERS', label: 'Orders', icon: RiShoppingBag3Line },
  { key: 'PURCHASES', label: 'Purchases', icon: RiCheckLine },
  { key: 'LOYALTY', label: 'Loyalty', icon: RiAwardLine },
  { key: 'ACTIVITY', label: 'Activity', icon: RiHistoryLine },
];

export const CustomerProfileDrawer: React.FC<{
  customerId: string | null;
  initialTab?: ProfileTab;
  onClose: () => void;
  onUpdated: () => Promise<void>;
}> = ({ customerId, initialTab = 'OVERVIEW', onClose, onUpdated }) => {
  const [tab, setTab] = useState<ProfileTab>(initialTab);
  const [loading, setLoading] = useState(false);
  const [customer, setCustomer] = useState<any | null>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersMeta, setOrdersMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('');
  const [purchaseHistory, setPurchaseHistory] = useState<any | null>(null);
  const [loyalty, setLoyalty] = useState<any | null>(null);
  const [loyaltyTxns, setLoyaltyTxns] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, customerId]);

  const loadOverview = useCallback(async () => {
    if (!customerId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await customersApi.get(customerId);
      const c = res.data;
      setCustomer(c);
      setFullName(c.fullName || '');
      setEmail(c.email || '');
      setPhone(c.phone || '');
      setNotes(c.notes || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer');
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  const loadOrders = useCallback(async () => {
    if (!customerId) return;
    try {
      const res = await customersApi.orders(customerId, {
        search: orderSearch || undefined,
        status: orderStatus || undefined,
        limit: 10,
      });
      setOrders(res.data || []);
      if (res.meta) setOrdersMeta(res.meta as any);
    } catch {
      // handled
    }
  }, [customerId, orderSearch, orderStatus]);

  useEffect(() => {
    if (!customerId) return;
    void loadOverview();
  }, [customerId, loadOverview]);

  useEffect(() => {
    if (!customerId) return;
    if (tab === 'ADDRESSES') {
      customersApi
        .addresses(customerId)
        .then((r) => setAddresses(r.data || []))
        .catch(() => {});
    } else if (tab === 'ORDERS') {
      void loadOrders();
    } else if (tab === 'PURCHASES') {
      customersApi
        .purchaseHistory(customerId)
        .then((r) => setPurchaseHistory(r.data))
        .catch(() => {});
    } else if (tab === 'LOYALTY') {
      Promise.all([customersApi.loyalty(customerId), customersApi.loyaltyTransactions(customerId)])
        .then(([l, tx]) => {
          setLoyalty(l.data);
          setLoyaltyTxns(tx.data || []);
        })
        .catch(() => {});
    } else if (tab === 'ACTIVITY') {
      customersApi
        .activity(customerId)
        .then((r) => setActivity(r.data || []))
        .catch(() => {});
    }
  }, [customerId, tab, loadOrders]);

  if (!customerId) return null;

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await customersApi.update(customerId, {
        fullName,
        email: email || null,
        phone,
        notes: notes || null,
      });
      setEditing(false);
      await Promise.all([loadOverview(), onUpdated()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mint text-sm font-extrabold text-brand-dark">
              {(customer?.fullName || 'C').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-ink">
                {customer?.fullName || 'Customer Profile'}
              </h2>
              <p className="text-xs text-ink-muted">
                {customer?.phone} {customer?.email ? `· ${customer.email}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-line px-4 py-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  tab === t.key ? 'bg-brand text-white' : 'text-ink-muted hover:bg-surface'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 text-xs">
          {error && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-semibold text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center">
              <RiLoader4Line className="mx-auto h-6 w-6 animate-spin text-brand" />
            </div>
          ) : tab === 'OVERVIEW' && customer ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-line bg-surface p-3">
                  <div className="text-[11px] text-ink-muted">Total Orders</div>
                  <div className="mt-0.5 text-lg font-extrabold text-ink">
                    {customer.totalOrders}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-surface p-3">
                  <div className="text-[11px] text-ink-muted">Total Spent</div>
                  <div className="mt-0.5 text-lg font-extrabold text-brand-dark">
                    ₹{Number(customer.totalSpent || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-surface p-3">
                  <div className="text-[11px] text-ink-muted">Avg Order Value</div>
                  <div className="mt-0.5 text-lg font-extrabold text-ink">
                    ₹{Number(customer.averageOrderValue || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-surface p-3">
                  <div className="text-[11px] text-ink-muted">Loyalty Points</div>
                  <div className="mt-0.5 text-lg font-extrabold text-amber-600">
                    {customer.loyaltyPoints}
                  </div>
                </div>
              </div>

              {editing ? (
                <form
                  onSubmit={handleSaveEdit}
                  className="space-y-3 rounded-2xl border border-line p-4"
                >
                  <div className="font-bold text-ink">Edit Customer Details</div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold">Full Name *</label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">Phone *</label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Internal Notes</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-xl border border-line px-4 py-2 font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-brand px-4 py-2 font-bold text-white"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-2xl border border-line p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink">Account Information</span>
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 font-bold hover:bg-surface"
                    >
                      <RiEditLine className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-ink-muted">
                    <div>
                      Customer ID: <span className="font-mono text-ink">{customer.id}</span>
                    </div>
                    <div>
                      Status:{' '}
                      <span className="font-bold text-ink">
                        {customer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div>
                      Registered:{' '}
                      <span className="text-ink">
                        {new Date(customer.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <div>
                      Last Login:{' '}
                      <span className="text-ink">
                        {customer.lastLoginAt
                          ? new Date(customer.lastLoginAt).toLocaleString('en-IN')
                          : '—'}
                      </span>
                    </div>
                    <div>
                      Last Order:{' '}
                      <span className="text-ink">
                        {customer.lastOrderDate
                          ? new Date(customer.lastOrderDate).toLocaleDateString('en-IN')
                          : 'No orders yet'}
                      </span>
                    </div>
                    {customer.statusReason && (
                      <div>
                        Suspension Reason:{' '}
                        <span className="text-rose-600">{customer.statusReason}</span>
                      </div>
                    )}
                  </div>
                  {customer.notes && (
                    <div className="rounded-xl bg-surface p-2.5 text-ink-muted">
                      Notes: {customer.notes}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : tab === 'ADDRESSES' ? (
            <div className="space-y-3">
              {addresses.length === 0 ? (
                <div className="rounded-2xl border border-line p-8 text-center text-ink-muted">
                  No saved addresses.
                </div>
              ) : (
                addresses.map((a) => (
                  <div key={a.id} className="rounded-2xl border border-line p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-ink">{a.label}</span>
                      <div className="flex gap-1.5">
                        {a.isDefault && (
                          <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-brand-dark">
                            Default Shipping
                          </span>
                        )}
                        {a.isDefaultBilling && (
                          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                            Default Billing
                          </span>
                        )}
                      </div>
                    </div>
                    {a.recipientName && (
                      <div className="mt-1 font-semibold text-ink">
                        {a.recipientName} {a.phone ? `· ${a.phone}` : ''}
                      </div>
                    )}
                    <div className="mt-1 text-ink-muted">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ''}
                      {a.landmark ? ` (${a.landmark})` : ''}, {a.city}, {a.state} - {a.postalCode},{' '}
                      {a.country}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : tab === 'ORDERS' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order #..."
                  className="flex-1 rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                />
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                >
                  <option value="">All Statuses</option>
                  {[
                    'PENDING',
                    'CONFIRMED',
                    'PROCESSING',
                    'SHIPPED',
                    'DELIVERED',
                    'CANCELLED',
                    'REFUNDED',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {orders.length === 0 ? (
                <div className="rounded-2xl border border-line p-8 text-center text-ink-muted">
                  No orders found ({ordersMeta.total}).
                </div>
              ) : (
                <div className="space-y-2">
                  {orders.map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between rounded-2xl border border-line p-3.5"
                    >
                      <div>
                        <div className="font-mono font-bold text-ink">{o.orderNumber}</div>
                        <div className="text-[11px] text-ink-muted">
                          {new Date(o.createdAt).toLocaleDateString('en-IN')} ·{' '}
                          {o.items?.length || 0} items · Payment: {o.paymentStatus}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-extrabold text-brand-dark">
                          ₹{Number(o.grandTotal || 0).toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] font-bold text-ink-muted">{o.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'PURCHASES' && purchaseHistory ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line p-3.5">
                <div className="text-ink-muted">Total Purchases</div>
                <div className="mt-1 text-lg font-extrabold">{purchaseHistory.totalPurchases}</div>
              </div>
              <div className="rounded-xl border border-line p-3.5">
                <div className="text-ink-muted">Completed</div>
                <div className="mt-1 text-lg font-extrabold text-emerald-700">
                  {purchaseHistory.completedPurchases}
                </div>
              </div>
              <div className="rounded-xl border border-line p-3.5">
                <div className="text-ink-muted">Qualifying Value</div>
                <div className="mt-1 text-lg font-extrabold text-brand-dark">
                  ₹
                  {Number(purchaseHistory.totalQualifyingPurchaseValue || 0).toLocaleString(
                    'en-IN',
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-line p-3.5">
                <div className="text-ink-muted">Cancelled</div>
                <div className="mt-1 text-lg font-extrabold text-rose-600">
                  {purchaseHistory.cancelledOrders}
                </div>
              </div>
              <div className="rounded-xl border border-line p-3.5">
                <div className="text-ink-muted">Returned</div>
                <div className="mt-1 text-lg font-extrabold text-amber-600">
                  {purchaseHistory.returnedOrders}
                </div>
              </div>
              <div className="rounded-xl border border-line p-3.5">
                <div className="text-ink-muted">Refunded</div>
                <div className="mt-1 text-lg font-extrabold text-indigo-600">
                  {purchaseHistory.refundedOrders}
                </div>
              </div>
            </div>
          ) : tab === 'LOYALTY' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-line bg-mint p-3">
                  <div className="text-brand-dark">Current Balance</div>
                  <div className="mt-1 text-lg font-extrabold text-brand-dark">
                    {loyalty?.currentBalance ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-line p-3">
                  <div className="text-ink-muted">Total Earned</div>
                  <div className="mt-1 text-lg font-extrabold text-emerald-700">
                    {loyalty?.totalEarned ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-line p-3">
                  <div className="text-ink-muted">Redeemed</div>
                  <div className="mt-1 text-lg font-extrabold text-amber-600">
                    {loyalty?.totalRedeemed ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-line p-3">
                  <div className="text-ink-muted">Expired</div>
                  <div className="mt-1 text-lg font-extrabold text-slate-600">
                    {loyalty?.expiredPoints ?? 0}
                  </div>
                </div>
              </div>
              {loyaltyTxns.length === 0 ? (
                <div className="rounded-2xl border border-line p-6 text-center text-ink-muted">
                  No loyalty transactions recorded yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {loyaltyTxns.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between rounded-xl border border-line p-3"
                    >
                      <div>
                        <div className="font-bold text-ink">{t.type}</div>
                        <div className="text-[11px] text-ink-muted">
                          {t.description || t.referenceId || '—'} ·{' '}
                          {new Date(t.createdAt).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-extrabold ${t.points >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}
                        >
                          {t.points > 0 ? `+${t.points}` : t.points} pts
                        </div>
                        <div className="text-[10px] text-ink-muted">Bal: {t.balanceAfter}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'ACTIVITY' ? (
            <div className="space-y-2.5">
              {activity.length === 0 ? (
                <div className="rounded-2xl border border-line p-8 text-center text-ink-muted">
                  No activity events recorded.
                </div>
              ) : (
                activity.map((ev) => (
                  <div key={ev.id} className="rounded-xl border border-line p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink">{ev.title}</span>
                      <span className="text-[10px] text-ink-muted">
                        {new Date(ev.timestamp).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="mt-0.5 text-ink-muted">{ev.description}</div>
                  </div>
                ))
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
