import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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
  RiCloseLine,
  RiDownload2Line,
  RiErrorWarningLine,
  RiFilePdfLine,
  RiGroupLine,
  RiLoader4Line,
  RiMapPinLine,
  RiRefreshLine,
  RiSearchLine,
  RiSendPlaneLine,
} from '@remixicon/react';
import { customerInsightsApi } from '../api/customer-insights.api';
import { saveFile } from '@/shared/lib/download';
import { REPORT_DATE_PRESETS, resolveReportRange } from '@/shared/lib/dateRange';

export const CustomerInsightsPage: React.FC = () => {
  const navigate = useNavigate();
  const initRange = resolveReportRange('LAST_30_DAYS');

  const [preset, setPreset] = useState('LAST_30_DAYS');
  const [startDate, setStartDate] = useState(initRange.startDate);
  const [endDate, setEndDate] = useState(initRange.endDate);
  const [channel, setChannel] = useState('ALL');
  const [segment, setSegment] = useState('ALL');
  const [customerStatus, setCustomerStatus] = useState('ALL');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [minClv, setMinClv] = useState('');

  const [overview, setOverview] = useState<any>(null);
  const [acquisition, setAcquisition] = useState<any>(null);
  const [retention, setRetention] = useState<any>(null);
  const [cohorts, setCohorts] = useState<any[]>([]);
  const [segments, setSegments] = useState<any[]>([]);
  const [behavior, setBehavior] = useState<any>(null);
  const [geography, setGeography] = useState<any[]>([]);
  const [channelsData, setChannelsData] = useState<any[]>([]);
  const [engagement, setEngagement] = useState<any[]>([]);

  const [topCustomers, setTopCustomers] = useState<any[]>([]);
  const [topMeta, setTopMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [custSearch, setCustSearch] = useState('');
  const [custPage, setCustPage] = useState(1);

  const [drawerSegment, setDrawerSegment] = useState<any | null>(null);
  const [segmentCusts, setSegmentCusts] = useState<any[]>([]);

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
      segment: segment === 'ALL' ? undefined : segment,
      customerStatus: customerStatus === 'ALL' ? undefined : customerStatus,
      city: city.trim() || undefined,
      state: stateName.trim() || undefined,
      minLifetimeValue: minClv || undefined,
    }),
    [startDate, endDate, channel, segment, customerStatus, city, stateName, minClv],
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, acq, ret, coh, seg, beh, geo, ch, eng] = await Promise.all([
        customerInsightsApi.overview(baseParams),
        customerInsightsApi.acquisition(baseParams),
        customerInsightsApi.retention(baseParams),
        customerInsightsApi.cohorts(baseParams),
        customerInsightsApi.segments(baseParams),
        customerInsightsApi.behavior(baseParams),
        customerInsightsApi.geography(baseParams),
        customerInsightsApi.channels(baseParams),
        customerInsightsApi.engagementAudiences(baseParams),
      ]);
      setOverview(ov.data);
      setAcquisition(acq.data);
      setRetention(ret.data);
      setCohorts(coh.data || []);
      setSegments(seg.data || []);
      setBehavior(beh.data);
      setGeography(geo.data || []);
      setChannelsData(ch.data || []);
      setEngagement(eng.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer insights.');
    } finally {
      setLoading(false);
    }
  }, [baseParams]);

  const loadTopCustomers = useCallback(async () => {
    try {
      const res = await customerInsightsApi.topCustomers({
        ...baseParams,
        page: custPage,
        limit: 10,
        search: custSearch.trim() || undefined,
      });
      setTopCustomers(res.data || []);
      if (res.meta) setTopMeta(res.meta as any);
    } catch {
      // handled
    }
  }, [baseParams, custPage, custSearch]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    void loadTopCustomers();
  }, [loadTopCustomers]);

  const openSegment = async (seg: any) => {
    setDrawerSegment(seg);
    try {
      const res = await customerInsightsApi.segmentCustomers(seg.id, { limit: 25 });
      setSegmentCusts(res.data || []);
    } catch {
      setSegmentCusts([]);
    }
  };

  const handleExportCsv = async () => {
    try {
      const csv = await customerInsightsApi.exportCsv(baseParams);
      saveFile(csv, `hopkid-customer-insights-${startDate}.csv`);
      showToast('Customer insights exported');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const m = overview?.metrics || {};
  const ch = overview?.changes || {};

  const kpiCards = [
    { label: 'Total Customers', val: m.totalCustomers ?? 0, delta: ch.totalCustomers ?? 0 },
    { label: 'New Customers', val: m.newCustomers ?? 0, delta: ch.newCustomers ?? 0 },
    { label: 'Active Customers', val: m.activeCustomers ?? 0, delta: ch.activeCustomers ?? 0 },
    {
      label: 'Returning Customers',
      val: m.returningCustomers ?? 0,
      delta: ch.returningCustomers ?? 0,
    },
    {
      label: 'Inactive Customers',
      val: m.inactiveCustomers ?? 0,
      delta: ch.inactiveCustomers ?? 0,
    },
    {
      label: 'Repeat Purchase Rate',
      val: `${m.repeatPurchaseRate ?? 0}%`,
      delta: ch.repeatPurchaseRate ?? 0,
    },
    {
      label: 'Avg Customer LTV',
      val: `₹${Number(m.averageClv || 0).toLocaleString('en-IN')}`,
      delta: ch.averageClv ?? 0,
    },
    {
      label: 'Avg Orders / Customer',
      val: m.averageOrdersPerCustomer ?? 0,
      delta: ch.averageOrdersPerCustomer ?? 0,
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
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Customer Insights</h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Acquisition, retention, cohort analysis, lifetime value, segmentation and buying
            behavior.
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
              void loadAll();
              void loadTopCustomers();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark"
          >
            <RiRefreshLine className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs">
        <div className="flex flex-wrap gap-1.5">
          {REPORT_DATE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                setPreset(p.key);
                if (p.key !== 'CUSTOM') {
                  const r = resolveReportRange(p.key);
                  setStartDate(r.startDate);
                  setEndDate(r.endDate);
                }
              }}
              className={`rounded-xl px-3 py-1.5 font-bold ${preset === p.key ? 'bg-brand text-white' : 'bg-surface text-ink-muted'}`}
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
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="ALL">All Segments</option>
            {segments.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={customerStatus}
            onChange={(e) => setCustomerStatus(e.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          />
          <input
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            placeholder="State"
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          />
          <input
            type="number"
            min={0}
            value={minClv}
            onChange={(e) => setMinClv(e.target.value)}
            placeholder="Min LTV (₹)"
            className="rounded-xl border border-line bg-surface px-3 py-2 font-medium"
          />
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
                  <RiGroupLine className="h-4 w-4" />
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
                  <span className="inline-block h-6 w-16 animate-pulse rounded bg-slate-100" />
                ) : (
                  c.val
                )}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-ink-muted">{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* Acquisition & Retention */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">Customer Acquisition</h2>
            <span className="text-xs font-bold text-brand-dark">
              Conv: {acquisition?.conversionRate ?? 0}% · Avg{' '}
              {acquisition?.avgDaysToFirstPurchase ?? 0}d to 1st purchase
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={acquisition?.series || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="registrations"
                  name="Registrations"
                  stroke="var(--color-brand)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="firstPurchases"
                  name="First Purchases"
                  stroke="var(--color-sunshine)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs space-y-4">
          <h2 className="text-base font-extrabold text-ink">Retention & Cohort Summary</h2>
          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-xl bg-surface p-3">
              <div className="text-ink-muted">Repeat Rate</div>
              <div className="mt-0.5 text-base font-extrabold text-brand-dark">
                {retention?.repeatPurchaseRate ?? 0}%
              </div>
            </div>
            <div className="rounded-xl bg-surface p-3">
              <div className="text-ink-muted">Retention Rate</div>
              <div className="mt-0.5 text-base font-extrabold text-ink">
                {retention?.retentionRate ?? 0}%
              </div>
            </div>
            <div className="rounded-xl bg-surface p-3">
              <div className="text-ink-muted">Frequency</div>
              <div className="mt-0.5 text-base font-extrabold text-ink">
                {retention?.purchaseFrequency ?? 0}x
              </div>
            </div>
            <div className="rounded-xl bg-surface p-3">
              <div className="text-ink-muted">Avg Gap</div>
              <div className="mt-0.5 text-base font-extrabold text-ink">
                {retention?.avgDaysBetweenPurchases ?? 0}d
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-surface text-[10px] font-bold uppercase text-ink-muted">
                <tr>
                  <th className="px-3 py-2">Cohort</th>
                  <th className="px-3 py-2">Size</th>
                  <th className="px-3 py-2">M0</th>
                  <th className="px-3 py-2">M1</th>
                  <th className="px-3 py-2">M2</th>
                  <th className="px-3 py-2">M3</th>
                  <th className="px-3 py-2">M6</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {cohorts.slice(0, 5).map((c) => (
                  <tr key={c.cohortMonth}>
                    <td className="px-3 py-2 font-bold">{c.cohortMonth}</td>
                    <td className="px-3 py-2">{c.cohortSize}</td>
                    <td className="px-3 py-2 font-bold text-brand-dark">{c.m0}%</td>
                    <td className="px-3 py-2">{c.m1 !== null ? `${c.m1}%` : '—'}</td>
                    <td className="px-3 py-2">{c.m2 !== null ? `${c.m2}%` : '—'}</td>
                    <td className="px-3 py-2">{c.m3 !== null ? `${c.m3}%` : '—'}</td>
                    <td className="px-3 py-2">{c.m6 !== null ? `${c.m6}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Dynamic Segmentation */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <h2 className="mb-3 text-base font-extrabold text-ink">
          Customer Segmentation (Click segment to inspect)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {segments.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => void openSegment(s)}
              className="rounded-2xl border border-line bg-surface p-3.5 text-left text-xs transition hover:border-brand hover:bg-mint/50"
            >
              <div className="font-extrabold text-ink">{s.name}</div>
              <div className="mt-1 text-lg font-extrabold text-brand-dark">{s.customerCount}</div>
              <div className="text-[11px] text-ink-muted">
                {s.percentageOfBase}% · ₹{Number(s.revenueContribution).toLocaleString('en-IN')}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Channels, Buying Behavior, Geography, Engagement */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs text-xs space-y-2.5">
          <h2 className="text-base font-extrabold text-ink">Channel Insights</h2>
          {channelsData.map((c) => (
            <div
              key={c.channel}
              className="flex items-center justify-between rounded-xl bg-surface px-3 py-2.5"
            >
              <div>
                <div className="font-bold text-ink">{c.channel}</div>
                <div className="text-[11px] text-ink-muted">
                  {c.customersAcquired} acquired · {c.repeatCustomers} repeat
                </div>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-brand-dark">
                  ₹{Number(c.revenue).toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-ink-muted">
                  {c.orders} orders · AOV ₹{c.aov}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs text-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">Buying Behavior</h2>
            <span className="font-bold text-brand-dark">
              Basket: {behavior?.averageBasketSize ?? 0} units
            </span>
          </div>
          <div className="font-bold text-ink-muted">Top Categories</div>
          {(behavior?.topCategories || []).slice(0, 4).map((c: any) => (
            <div key={c.name} className="flex justify-between border-b border-line py-1">
              <span>{c.name}</span>
              <span className="font-bold">{c.units} units</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs text-xs space-y-2.5">
          <h2 className="text-base font-extrabold text-ink">Engagement Opportunities</h2>
          {engagement.map((e) => (
            <div
              key={e.key}
              className="flex items-center justify-between rounded-xl bg-surface px-3 py-2"
            >
              <span className="font-bold text-ink">
                {e.label} ({e.count})
              </span>
              <button
                type="button"
                onClick={() => navigate('/marketing/notifications')}
                className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1 font-bold text-white"
              >
                <RiSendPlaneLine className="h-3 w-3" /> Target
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Geo Analytics */}
      {geography.length > 0 && (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <h2 className="mb-3 flex items-center gap-1.5 text-base font-extrabold text-ink">
            <RiMapPinLine className="h-4 w-4 text-brand" />
            <span>Geographic Distribution</span>
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {geography.slice(0, 8).map((g) => (
              <div
                key={`${g.state}-${g.city}`}
                className="rounded-xl border border-line bg-surface p-3"
              >
                <div className="font-bold text-ink">
                  {g.city}, {g.state}
                </div>
                <div className="mt-1 text-ink-muted">
                  {g.customerCount} customers · {g.orders} orders
                </div>
                <div className="font-extrabold text-brand-dark">
                  ₹{Number(g.revenue).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Customers Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-extrabold text-ink">Top Customers ({topMeta.total})</h2>
          <div className="relative w-64">
            <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              value={custSearch}
              onChange={(e) => {
                setCustSearch(e.target.value);
                setCustPage(1);
              }}
              placeholder="Search customer..."
              className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-xs"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">AOV</th>
                <th className="px-4 py-3">Lifetime Value</th>
                <th className="px-4 py-3">Segment</th>
                <th className="px-4 py-3">Channel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center">
                    <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
                  </td>
                </tr>
              ) : topCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ink-muted">
                    No customers found.
                  </td>
                </tr>
              ) : (
                topCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-surface">
                    <td className="px-4 py-3 font-bold text-ink">{c.fullName}</td>
                    <td className="px-4 py-3 text-ink-muted">
                      {c.phone} {c.email ? `· ${c.email}` : ''}
                    </td>
                    <td className="px-4 py-3 font-bold">{c.totalOrders}</td>
                    <td className="px-4 py-3">
                      ₹{Number(c.averageOrderValue).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-extrabold text-brand-dark">
                      ₹{Number(c.lifetimeValue).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{c.segment.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-ink-muted">{c.primaryChannel || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs">
          <span className="text-ink-muted">
            Page {topMeta.page} of {topMeta.totalPages || 1}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={custPage <= 1}
              onClick={() => setCustPage((p) => p - 1)}
              className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={custPage >= (topMeta.totalPages || 1)}
              onClick={() => setCustPage((p) => p + 1)}
              className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Segment Customers Drawer */}
      {drawerSegment && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-lg">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="text-base font-extrabold text-ink">{drawerSegment.name}</h3>
                <p className="text-xs text-ink-muted">{drawerSegment.customerCount} customers</p>
              </div>
              <button type="button" onClick={() => setDrawerSegment(null)}>
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-5 text-xs">
              {segmentCusts.length === 0 ? (
                <div className="py-8 text-center text-ink-muted">No customers in this segment.</div>
              ) : (
                segmentCusts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-line p-3"
                  >
                    <div>
                      <div className="font-bold text-ink">{c.fullName}</div>
                      <div className="text-ink-muted">{c.phone}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-brand-dark">
                        ₹{Number(c.lifetimeValue).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-ink-muted">{c.totalOrders} orders</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
