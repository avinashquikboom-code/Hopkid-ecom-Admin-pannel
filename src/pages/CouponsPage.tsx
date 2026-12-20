import React, { useCallback, useEffect, useState } from 'react';
import {
  RiAddLine,
  RiArchiveLine,
  RiBarChartLine,
  RiCheckLine,
  RiCloseLine,
  RiCoupon3Line,
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiFileCopyLine,
  RiLoader4Line,
  RiPauseCircleLine,
  RiPlayCircleLine,
  RiRefreshLine,
  RiSearchLine,
  RiShuffleLine,
} from '@remixicon/react';
import { couponsApi } from '../services/coupons.api';
import { categoriesApi } from '../services/categories.api';
import { brandsApi } from '../services/brands.api';

const DISCOUNT_TYPES = [
  { value: 'PERCENTAGE', label: 'Percentage Discount (%)' },
  { value: 'FIXED', label: 'Fixed Amount Discount (₹)' },
  { value: 'BUY_X_GET_Y', label: 'Buy X Get Y' },
  { value: 'BOGO', label: 'Buy One Get One (BOGO)' },
  { value: 'FREE_SHIPPING', label: 'Free Shipping' },
  { value: 'BUNDLE', label: 'Bundle Discount (%)' },
  { value: 'FIRST_ORDER', label: 'First Order Discount (%)' },
];

const CHANNELS = [
  { value: 'ECOM_WEB', label: 'Ecommerce Website' },
  { value: 'ECOM_APP', label: 'Flutter Customer App' },
  { value: 'POS', label: 'POS Terminal' },
];

const STATUS_TABS = ['ALL', 'ACTIVE', 'DRAFT', 'SCHEDULED', 'PAUSED', 'EXPIRED', 'ARCHIVED'] as const;

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SCHEDULED: 'border-sky-200 bg-sky-50 text-sky-700',
  DRAFT: 'border-slate-200 bg-slate-100 text-slate-700',
  PAUSED: 'border-amber-200 bg-amber-50 text-amber-700',
  EXPIRED: 'border-rose-200 bg-rose-50 text-rose-700',
  ARCHIVED: 'border-zinc-200 bg-zinc-100 text-zinc-600',
};

export const CouponsPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [statusTab, setStatusTab] = useState<(typeof STATUS_TABS)[number]>('ALL');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [channelFilter, setChannelFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);

  // Create / Edit Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [type, setType] = useState('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('15');
  const [maxDiscountAmount, setMaxDiscountAmount] = useState('300');
  const [minOrderAmount, setMinOrderAmount] = useState('499');
  const [minItemQuantity, setMinItemQuantity] = useState('0');
  const [buyQuantity, setBuyQuantity] = useState('2');
  const [getQuantity, setGetQuantity] = useState('1');
  const [rewardDiscountPercent, setRewardDiscountPercent] = useState('100');
  const [firstOrderOnly, setFirstOrderOnly] = useState(false);
  const [customerEligibility, setCustomerEligibility] = useState('ALL');
  const [targetCategoryIds, setTargetCategoryIds] = useState<string[]>([]);
  const [targetBrandIds, setTargetBrandIds] = useState<string[]>([]);
  const [usageLimit, setUsageLimit] = useState('');
  const [perCustomerLimit, setPerCustomerLimit] = useState('1');
  const [dailyUsageLimit, setDailyUsageLimit] = useState('');
  const [oneTimeUse, setOneTimeUse] = useState(false);
  const [isStackable, setIsStackable] = useState(false);
  const [priority, setPriority] = useState('0');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [channels, setChannels] = useState<string[]>(['ECOM_WEB', 'ECOM_APP', 'POS']);

  // Detail Drawer
  const [detailCoupon, setDetailCoupon] = useState<any | null>(null);
  const [detailTab, setDetailTab] = useState<'OVERVIEW' | 'REDEMPTIONS' | 'ANALYTICS'>('OVERVIEW');
  const [redemptions, setRedemptions] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [st, list] = await Promise.all([
        couponsApi.stats(),
        couponsApi.list({
          page,
          limit,
          status: statusTab === 'ALL' ? undefined : statusTab,
          includeArchived: statusTab === 'ARCHIVED' ? 'true' : undefined,
          search: search.trim() || undefined,
          type: typeFilter || undefined,
          channel: channelFilter || undefined,
        }),
      ]);
      setStats(st.data);
      setCoupons(list.data || []);
      if (list.meta) setMeta(list.meta as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load coupons.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusTab, search, typeFilter, channelFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    Promise.all([
      categoriesApi.list({ limit: 100 }).catch(() => ({ data: [] })),
      brandsApi.list({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([c, b]) => {
      setCategories(c.data || []);
      setBrands(b.data || []);
    });
  }, []);

  const openCreate = () => {
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    setEditingId(null);
    setName('');
    setCode('');
    setDescription('');
    setInternalNotes('');
    setType('PERCENTAGE');
    setDiscountValue('15');
    setMaxDiscountAmount('300');
    setMinOrderAmount('499');
    setMinItemQuantity('0');
    setBuyQuantity('2');
    setGetQuantity('1');
    setRewardDiscountPercent('100');
    setFirstOrderOnly(false);
    setCustomerEligibility('ALL');
    setTargetCategoryIds([]);
    setTargetBrandIds([]);
    setUsageLimit('');
    setPerCustomerLimit('1');
    setDailyUsageLimit('');
    setOneTimeUse(false);
    setIsStackable(false);
    setPriority('0');
    setStartsAt(now.toISOString().slice(0, 16));
    setEndsAt(nextMonth.toISOString().slice(0, 16));
    setChannels(['ECOM_WEB', 'ECOM_APP', 'POS']);
    setDrawerOpen(true);
  };

  const openEdit = (c: any) => {
    setEditingId(c.id);
    setName(c.name || '');
    setCode(c.code || '');
    setDescription(c.description || '');
    setInternalNotes(c.internalNotes || '');
    setType(c.type || 'PERCENTAGE');
    setDiscountValue(String(c.discountValue ?? 0));
    setMaxDiscountAmount(c.maxDiscountAmount !== null && c.maxDiscountAmount !== undefined ? String(c.maxDiscountAmount) : '');
    setMinOrderAmount(String(c.minOrderAmount ?? 0));
    setMinItemQuantity(String(c.minItemQuantity ?? 0));
    setBuyQuantity(String(c.buyQuantity ?? 2));
    setGetQuantity(String(c.getQuantity ?? 1));
    setRewardDiscountPercent(String(c.rewardDiscountPercent ?? 100));
    setFirstOrderOnly(Boolean(c.firstOrderOnly));
    setCustomerEligibility(c.customerEligibility || 'ALL');
    setTargetCategoryIds(c.targetCategoryIds || []);
    setTargetBrandIds(c.targetBrandIds || []);
    setUsageLimit(c.usageLimit !== null && c.usageLimit !== undefined ? String(c.usageLimit) : '');
    setPerCustomerLimit(c.perCustomerLimit !== null && c.perCustomerLimit !== undefined ? String(c.perCustomerLimit) : '');
    setDailyUsageLimit(c.dailyUsageLimit !== null && c.dailyUsageLimit !== undefined ? String(c.dailyUsageLimit) : '');
    setOneTimeUse(Boolean(c.oneTimeUse));
    setIsStackable(Boolean(c.isStackable));
    setPriority(String(c.priority ?? 0));
    setStartsAt(c.startsAt ? new Date(c.startsAt).toISOString().slice(0, 16) : '');
    setEndsAt(c.endsAt ? new Date(c.endsAt).toISOString().slice(0, 16) : '');
    setChannels(c.channels?.length ? c.channels : ['ECOM_WEB', 'ECOM_APP', 'POS']);
    setDrawerOpen(true);
  };

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'HOP';
    for (let i = 0; i < 6; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
    setCode(out);
  };

  const toggleChannel = (ch: string) => {
    setChannels((prev) => (prev.includes(ch) ? (prev.length > 1 ? prev.filter((x) => x !== ch) : prev) : [...prev, ch]));
  };

  const handleSave = async (targetStatus: 'DRAFT' | 'ACTIVE') => {
    if (!name.trim() || !startsAt || !endsAt) {
      setError('Coupon name, start date, and end date are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        code: code.trim().toUpperCase() || undefined,
        description: description.trim() || null,
        internalNotes: internalNotes.trim() || null,
        type,
        status: targetStatus,
        discountValue: type === 'FREE_SHIPPING' ? 0 : Number(discountValue) || 0,
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
        minOrderAmount: Number(minOrderAmount) || 0,
        minItemQuantity: Number(minItemQuantity) || 0,
        buyQuantity: type === 'BUY_X_GET_Y' || type === 'BOGO' ? Number(buyQuantity) || 1 : null,
        getQuantity: type === 'BUY_X_GET_Y' || type === 'BOGO' ? Number(getQuantity) || 1 : null,
        rewardDiscountPercent: Number(rewardDiscountPercent) || 100,
        firstOrderOnly,
        customerEligibility,
        targetCategoryIds,
        targetBrandIds,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        perCustomerLimit: oneTimeUse ? 1 : (perCustomerLimit ? Number(perCustomerLimit) : null),
        dailyUsageLimit: dailyUsageLimit ? Number(dailyUsageLimit) : null,
        oneTimeUse,
        isStackable,
        priority: Number(priority) || 0,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        channels,
      };
      if (editingId) {
        await couponsApi.update(editingId, payload);
        showToast('Coupon updated');
      } else {
        await couponsApi.create(payload);
        showToast('Coupon created');
      }
      setDrawerOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (id: string, action: 'activate' | 'pause' | 'archive' | 'duplicate' | 'delete') => {
    try {
      if (action === 'activate') await couponsApi.updateStatus(id, { status: 'ACTIVE', isActive: true });
      if (action === 'pause') await couponsApi.updateStatus(id, { status: 'PAUSED', isActive: false });
      if (action === 'archive') await couponsApi.updateStatus(id, { status: 'ARCHIVED', isActive: false });
      if (action === 'duplicate') await couponsApi.duplicate(id);
      if (action === 'delete') await couponsApi.remove(id);
      await loadData();
      showToast(`Coupon ${action}d`);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action} coupon`);
    }
  };

  const openDetails = async (c: any) => {
    setDetailCoupon(c);
    setDetailTab('OVERVIEW');
    try {
      const [rRes, aRes] = await Promise.all([couponsApi.redemptions(c.id), couponsApi.analytics(c.id)]);
      setRedemptions(rRes.data || []);
      setAnalytics(aRes.data || null);
    } catch {
      // ignore
    }
  };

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
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Coupons & Offers Engine</h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Create, target and track discount coupons across Ecommerce Website, Flutter App and POS.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" onClick={() => void loadData()} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink-muted hover:bg-surface">
            <RiRefreshLine className="h-4 w-4" />
            <span>Refresh</span>
          </button>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark">
            <RiAddLine className="h-4 w-4" />
            <span>Create Coupon</span>
          </button>
        </div>
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {[
          { label: 'Total Coupons', val: stats?.totalCoupons ?? 0, tone: 'text-brand bg-mint' },
          { label: 'Active Coupons', val: stats?.activeCoupons ?? 0, tone: 'text-emerald-700 bg-emerald-50' },
          { label: 'Scheduled', val: stats?.scheduledCoupons ?? 0, tone: 'text-sky-700 bg-sky-50' },
          { label: 'Expired', val: stats?.expiredCoupons ?? 0, tone: 'text-rose-700 bg-rose-50' },
          { label: 'Total Redemptions', val: stats?.totalRedemptions ?? 0, tone: 'text-indigo-700 bg-indigo-50' },
          { label: 'Discount Given', val: `₹${Number(stats?.totalDiscountGiven ?? 0).toLocaleString('en-IN')}`, tone: 'text-brand-dark bg-mint' },
          { label: 'Near Usage Limit', val: stats?.nearUsageLimitCount ?? 0, tone: 'text-amber-700 bg-amber-50' },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <span className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${c.tone}`}>
              <RiCoupon3Line className="h-4 w-4" />
            </span>
            <div className="mt-2 text-xl font-extrabold text-ink">{c.val}</div>
            <div className="text-[11px] font-medium text-ink-muted">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Status Tabs */}
      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 shadow-2xs">
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setStatusTab(t);
              setPage(1);
            }}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold ${
              statusTab === t ? 'bg-brand text-white' : 'text-ink-muted hover:bg-surface'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs md:grid-cols-12">
        <div className="relative md:col-span-5">
          <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search coupon name or code..."
            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
          />
        </div>
        <div className="md:col-span-4">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium">
            <option value="">All Discount Types</option>
            {DISCOUNT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="md:col-span-3">
          <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium">
            <option value="">All Channels</option>
            {CHANNELS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Coupon</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Min / Max</th>
                <th className="px-4 py-3">Usage</th>
                <th className="px-4 py-3">Validity</th>
                <th className="px-4 py-3">Channels</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center"><RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" /></td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-ink-muted">No coupons found. Click "Create Coupon" to add one.</td></tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-surface">
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{c.name}</div>
                      <span className="mt-0.5 inline-block rounded bg-mint px-2 py-0.5 font-mono text-[11px] font-bold text-brand-dark">{c.code}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{c.type}</td>
                    <td className="px-4 py-3 font-extrabold text-ink">
                      {c.type === 'FREE_SHIPPING'
                        ? 'Free Ship'
                        : c.type === 'FIXED' || c.type === 'COUPON'
                          ? `₹${c.discountValue}`
                          : `${c.discountValue}%`}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      ₹{c.minOrderAmount} / {c.maxDiscountAmount ? `₹${c.maxDiscountAmount}` : '∞'}
                    </td>
                    <td className="px-4 py-3 font-bold text-ink">
                      {c.usedCount} / {c.usageLimit ?? '∞'}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-ink-muted">
                      {new Date(c.startsAt).toLocaleDateString('en-IN')} → {new Date(c.endsAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-ink-muted">{(c.channels || []).join(', ')}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ''}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button type="button" title="View Details" onClick={() => void openDetails(c)} className="rounded-lg border border-line p-1.5 hover:bg-surface"><RiEyeLine className="h-3.5 w-3.5" /></button>
                        <button type="button" title="Edit" onClick={() => openEdit(c)} className="rounded-lg border border-line p-1.5 hover:bg-surface"><RiEditLine className="h-3.5 w-3.5" /></button>
                        {c.status === 'ACTIVE' ? (
                          <button type="button" title="Pause" onClick={() => void handleAction(c.id, 'pause')} className="rounded-lg border border-amber-200 p-1.5 text-amber-700 hover:bg-amber-50"><RiPauseCircleLine className="h-3.5 w-3.5" /></button>
                        ) : c.status !== 'ARCHIVED' ? (
                          <button type="button" title="Activate" onClick={() => void handleAction(c.id, 'activate')} className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700 hover:bg-emerald-50"><RiPlayCircleLine className="h-3.5 w-3.5" /></button>
                        ) : null}
                        <button type="button" title="Duplicate" onClick={() => void handleAction(c.id, 'duplicate')} className="rounded-lg border border-line p-1.5 hover:bg-surface"><RiFileCopyLine className="h-3.5 w-3.5" /></button>
                        {c.usedCount === 0 ? (
                          <button type="button" title="Delete" onClick={() => void handleAction(c.id, 'delete')} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"><RiDeleteBinLine className="h-3.5 w-3.5" /></button>
                        ) : c.status !== 'ARCHIVED' ? (
                          <button type="button" title="Archive" onClick={() => void handleAction(c.id, 'archive')} className="rounded-lg border border-line p-1.5 text-ink-muted"><RiArchiveLine className="h-3.5 w-3.5" /></button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {coupons.map((c) => (
          <div key={c.id} className="rounded-2xl border border-line bg-white p-4 text-xs shadow-2xs space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-bold text-ink">{c.name}</div>
                <span className="mt-0.5 inline-block rounded bg-mint px-2 py-0.5 font-mono font-bold text-brand-dark">{c.code}</span>
              </div>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ''}`}>{c.status}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>{c.type}</span>
              <span>Used: {c.usedCount} / {c.usageLimit ?? '∞'}</span>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => void openDetails(c)} className="flex-1 rounded-xl bg-brand py-2 font-bold text-white">Details</button>
              <button type="button" onClick={() => openEdit(c)} className="flex-1 rounded-xl border border-line py-2 font-bold">Edit</button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs shadow-2xs">
        <span className="text-ink-muted">Page {meta.page} of {meta.totalPages || 1} ({meta.total} coupons)</span>
        <div className="flex items-center gap-2">
          <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} className="rounded-lg border border-line bg-surface px-2 py-1 font-bold">
            {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n} / page</option>)}
          </select>
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Prev</button>
          <button type="button" disabled={page >= (meta.totalPages || 1)} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Next</button>
        </div>
      </div>

      {/* Create / Edit Coupon Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-[780px]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-base font-extrabold text-ink">{editingId ? 'Edit Coupon' : 'Create Coupon'}</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-lg p-1.5 text-ink-muted"><RiCloseLine className="h-5 w-5" /></button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              {/* A. Basic Info */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">A. Basic Information</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Coupon Name *</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Summer Welcome Offer" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Coupon Code *</label>
                    <div className="flex gap-1.5">
                      <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))} placeholder="HOPKID20" className="flex-1 rounded-xl border border-line bg-surface px-3 py-2.5 font-mono font-bold uppercase" />
                      <button type="button" onClick={generateRandomCode} title="Generate Random Code" className="rounded-xl border border-line px-3 hover:bg-surface">
                        <RiShuffleLine className="h-4 w-4 text-brand" />
                      </button>
                    </div>
                  </div>
                </div>
                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Customer-facing offer description..." className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
              </div>

              {/* B. Discount Configuration */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">B. Discount Configuration</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Discount Type</label>
                    <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium">
                      {DISCOUNT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  {type !== 'FREE_SHIPPING' && (
                    <div>
                      <label className="mb-1 block font-semibold">{type === 'FIXED' ? 'Discount Amount (₹)' : 'Discount Value (%)'}</label>
                      <input type="number" min={0} value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold" />
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block font-semibold">Max Discount Cap (₹)</label>
                    <input type="number" min={0} value={maxDiscountAmount} onChange={(e) => setMaxDiscountAmount(e.target.value)} placeholder="Optional" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold" />
                  </div>
                </div>
                {(type === 'BUY_X_GET_Y' || type === 'BOGO') && (
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold">Buy Qty</label>
                      <input type="number" min={1} value={buyQuantity} onChange={(e) => setBuyQuantity(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">Get Qty</label>
                      <input type="number" min={1} value={getQuantity} onChange={(e) => setGetQuantity(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">Reward Discount %</label>
                      <input type="number" min={0} max={100} value={rewardDiscountPercent} onChange={(e) => setRewardDiscountPercent(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                    </div>
                  </div>
                )}
              </div>

              {/* C & D. Eligibility & Targeting */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">C. Eligibility & Product Targeting</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Min Order Amount (₹)</label>
                    <input type="number" min={0} value={minOrderAmount} onChange={(e) => setMinOrderAmount(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Min Item Quantity</label>
                    <input type="number" min={0} value={minItemQuantity} onChange={(e) => setMinItemQuantity(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Customer Eligibility</label>
                    <select value={customerEligibility} onChange={(e) => setCustomerEligibility(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium">
                      <option value="ALL">All Customers</option>
                      <option value="NEW">New Customers</option>
                      <option value="EXISTING">Existing Customers</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Target Categories (Optional)</label>
                    <select
                      multiple
                      value={targetCategoryIds}
                      onChange={(e) => setTargetCategoryIds(Array.from(e.target.selectedOptions, (o) => o.value))}
                      className="h-20 w-full rounded-xl border border-line bg-surface p-2 text-xs"
                    >
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Target Brands (Optional)</label>
                    <select
                      multiple
                      value={targetBrandIds}
                      onChange={(e) => setTargetBrandIds(Array.from(e.target.selectedOptions, (o) => o.value))}
                      className="h-20 w-full rounded-xl border border-line bg-surface p-2 text-xs"
                    >
                      {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                </div>
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={firstOrderOnly} onChange={(e) => setFirstOrderOnly(e.target.checked)} className="h-4 w-4 accent-brand" />
                  <span>First-order-only coupon</span>
                </label>
              </div>

              {/* E, F, G. Limits, Validity, Channels */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">D. Usage Limits, Validity & Channels</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Total Usage Limit</label>
                    <input type="number" min={1} value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} placeholder="Unlimited" className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Per-Customer Limit</label>
                    <input type="number" min={1} value={perCustomerLimit} onChange={(e) => setPerCustomerLimit(e.target.value)} placeholder="Unlimited" className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Daily Limit</label>
                    <input type="number" min={1} value={dailyUsageLimit} onChange={(e) => setDailyUsageLimit(e.target.value)} placeholder="Unlimited" className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Start Date & Time *</label>
                    <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">End Date & Time *</label>
                    <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  {CHANNELS.map((ch) => (
                    <label key={ch.value} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-2 font-bold">
                      <input type="checkbox" checked={channels.includes(ch.value)} onChange={() => toggleChannel(ch.value)} className="h-4 w-4 accent-brand" />
                      <span>{ch.label}</span>
                    </label>
                  ))}
                </div>
                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="flex items-center gap-2 font-semibold">
                    <input type="checkbox" checked={oneTimeUse} onChange={(e) => setOneTimeUse(e.target.checked)} className="h-4 w-4 accent-brand" />
                    <span>One-time use per customer</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold">
                    <input type="checkbox" checked={isStackable} onChange={(e) => setIsStackable(e.target.checked)} className="h-4 w-4 accent-brand" />
                    <span>Allow coupon stacking</span>
                  </label>
                </div>
              </div>

              {/* Live Preview */}
              <div className="rounded-2xl border border-brand/30 bg-mint p-4">
                <div className="font-extrabold text-brand-dark">Live Coupon Summary</div>
                <div className="mt-1 text-ink">
                  Code <span className="font-mono font-extrabold">{code || 'AUTO'}</span> · {type} ({type === 'FIXED' ? `₹${discountValue}` : `${discountValue}%`}) · Min Order ₹{minOrderAmount} · Channels: {channels.join(', ')}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-line px-5 py-3.5 text-xs">
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl border border-line px-4 py-2.5 font-bold">Cancel</button>
              <button type="button" disabled={saving} onClick={() => void handleSave('DRAFT')} className="rounded-xl border border-line px-4 py-2.5 font-bold">Save as Draft</button>
              <button type="button" disabled={saving} onClick={() => void handleSave('ACTIVE')} className="inline-flex items-center gap-1 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark">
                {saving && <RiLoader4Line className="h-4 w-4 animate-spin" />}
                <span>Publish Coupon</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail & Analytics Drawer */}
      {detailCoupon && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-base font-extrabold text-ink">{detailCoupon.name}</h2>
                <span className="font-mono text-xs font-bold text-brand-dark">{detailCoupon.code}</span>
              </div>
              <button type="button" onClick={() => setDetailCoupon(null)}><RiCloseLine className="h-5 w-5" /></button>
            </div>
            <div className="flex gap-2 border-b border-line px-5 py-2 text-xs">
              {(['OVERVIEW', 'REDEMPTIONS', 'ANALYTICS'] as const).map((t) => (
                <button key={t} type="button" onClick={() => setDetailTab(t)} className={`rounded-xl px-3 py-1.5 font-bold ${detailTab === t ? 'bg-brand text-white' : 'text-ink-muted'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-5 text-xs">
              {detailTab === 'OVERVIEW' ? (
                <div className="space-y-2 rounded-2xl border border-line p-4 text-ink-muted">
                  <div>Type: <span className="font-bold text-ink">{detailCoupon.type}</span></div>
                  <div>Status: <span className="font-bold text-ink">{detailCoupon.status}</span></div>
                  <div>Used: <span className="font-bold text-ink">{detailCoupon.usedCount} / {detailCoupon.usageLimit ?? 'Unlimited'}</span></div>
                  <div>Channels: <span className="font-bold text-ink">{(detailCoupon.channels || []).join(', ')}</span></div>
                  <div>Valid: <span className="text-ink">{new Date(detailCoupon.startsAt).toLocaleString('en-IN')} → {new Date(detailCoupon.endsAt).toLocaleString('en-IN')}</span></div>
                </div>
              ) : detailTab === 'REDEMPTIONS' ? (
                redemptions.length === 0 ? (
                  <div className="rounded-xl border border-line p-6 text-center text-ink-muted">No redemptions recorded yet.</div>
                ) : (
                  <div className="space-y-2">
                    {redemptions.map((r) => (
                      <div key={r.id} className="flex justify-between rounded-xl border border-line p-3">
                        <div>
                          <div className="font-bold text-ink">{r.channel} · {r.status}</div>
                          <div className="text-ink-muted">{new Date(r.redeemedAt).toLocaleString('en-IN')}</div>
                        </div>
                        <div className="font-extrabold text-brand-dark">-₹{Number(r.discountAmount).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                )
              ) : analytics ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-line p-3">
                    <div className="text-ink-muted">Total Redemptions</div>
                    <div className="mt-1 flex items-center gap-1 text-lg font-extrabold"><RiBarChartLine className="h-4 w-4 text-brand" />{analytics.totalRedemptions}</div>
                  </div>
                  <div className="rounded-xl border border-line p-3">
                    <div className="text-ink-muted">Total Discount Given</div>
                    <div className="mt-1 text-lg font-extrabold text-brand-dark">₹{Number(analytics.totalDiscountGiven).toLocaleString('en-IN')}</div>
                  </div>
                  <div className="rounded-xl border border-line p-3">
                    <div className="text-ink-muted">Avg Discount / Order</div>
                    <div className="mt-1 text-lg font-extrabold">₹{Number(analytics.averageDiscountPerOrder).toLocaleString('en-IN')}</div>
                  </div>
                  <div className="rounded-xl border border-line p-3">
                    <div className="text-ink-muted">Remaining Usage</div>
                    <div className="mt-1 text-lg font-extrabold">{analytics.remainingUsage ?? '∞'}</div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
