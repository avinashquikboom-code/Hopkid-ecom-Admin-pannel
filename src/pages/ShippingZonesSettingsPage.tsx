import React, { useCallback, useEffect, useState } from 'react';
import {
  RiTruckLine,
  RiAddLine,
  RiSearchLine,
  RiEditLine,
  RiDeleteBin6Line,
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiRefreshLine,
  RiCalculatorLine,
} from '@remixicon/react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { useAdminAuth } from '../context/AuthContext';

export const ShippingZonesSettingsPage: React.FC = () => {
  const { hasPermission } = useAdminAuth();
  const canManage = hasPermission('store_settings.manage');

  const [tab, setTab] = useState<'zones' | 'methods' | 'couriers'>('zones');
  const [zones, setZones] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalZones: 0,
    activeZones: 0,
    inactiveZones: 0,
    freeShippingZones: 0,
    configuredCouriers: 0,
  });
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [methods, setMethods] = useState<any[]>([]);
  const [couriers, setCouriers] = useState<any[]>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Right-side Zone Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<any | null>(null);
  const [zoneForm, setZoneForm] = useState({
    zoneName: '',
    description: '',
    country: 'India',
    state: '',
    city: '',
    district: '',
    pincodesText: '',
    shippingCharge: '49',
    freeShippingThreshold: '999',
    minOrderAmount: '',
    maxOrderWeight: '',
    estimatedDays: '3',
    priority: '0',
    isActive: true,
  });
  const [savingZone, setSavingZone] = useState(false);

  // Shipping Calculator
  const [calcInput, setCalcInput] = useState({ pincode: '', cartValue: '500', methodCode: 'STANDARD' });
  const [calcResult, setCalcResult] = useState<any | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadZones = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ecommerceAdminApi.getShippingZones({
        page,
        limit: 15,
        search: search.trim() || undefined,
        isActive: statusFilter || undefined,
      });
      setZones(res.data.items || []);
      if (res.data.stats) setStats(res.data.stats);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load shipping zones');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  const loadMethodsAndCouriers = useCallback(async () => {
    try {
      const [mRes, cRes] = await Promise.all([
        ecommerceAdminApi.getShippingMethods(),
        ecommerceAdminApi.getCourierPartners(),
      ]);
      setMethods(mRes.data || []);
      setCouriers(cRes.data || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void loadZones();
  }, [loadZones]);

  useEffect(() => {
    void loadMethodsAndCouriers();
  }, [loadMethodsAndCouriers]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const openCreateDrawer = () => {
    setEditingZone(null);
    setZoneForm({
      zoneName: '',
      description: '',
      country: 'India',
      state: '',
      city: '',
      district: '',
      pincodesText: '',
      shippingCharge: '49',
      freeShippingThreshold: '999',
      minOrderAmount: '',
      maxOrderWeight: '',
      estimatedDays: '3',
      priority: '0',
      isActive: true,
    });
    setDrawerOpen(true);
  };

  const openEditDrawer = (z: any) => {
    setEditingZone(z);
    setZoneForm({
      zoneName: z.zoneName || '',
      description: z.description || '',
      country: z.country || 'India',
      state: z.state || '',
      city: z.city || '',
      district: z.district || '',
      pincodesText: Array.isArray(z.pincodes) ? z.pincodes.join(', ') : '',
      shippingCharge: String(z.shippingCharge ?? '0'),
      freeShippingThreshold: z.freeShippingThreshold != null ? String(z.freeShippingThreshold) : '',
      minOrderAmount: z.minOrderAmount != null ? String(z.minOrderAmount) : '',
      maxOrderWeight: z.maxOrderWeight != null ? String(z.maxOrderWeight) : '',
      estimatedDays: String(z.estimatedDays ?? '3'),
      priority: String(z.priority ?? '0'),
      isActive: Boolean(z.isActive),
    });
    setDrawerOpen(true);
  };

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || savingZone) return;
    if (!zoneForm.zoneName.trim()) {
      showToast('error', 'Zone Name is required.');
      return;
    }

    setSavingZone(true);
    try {
      const payload = {
        zoneName: zoneForm.zoneName.trim(),
        description: zoneForm.description.trim() || null,
        country: zoneForm.country.trim() || 'India',
        state: zoneForm.state.trim() || null,
        city: zoneForm.city.trim() || null,
        district: zoneForm.district.trim() || null,
        pincodes: zoneForm.pincodesText,
        shippingCharge: Number(zoneForm.shippingCharge || 0),
        freeShippingThreshold: zoneForm.freeShippingThreshold !== '' ? Number(zoneForm.freeShippingThreshold) : null,
        minOrderAmount: zoneForm.minOrderAmount !== '' ? Number(zoneForm.minOrderAmount) : null,
        maxOrderWeight: zoneForm.maxOrderWeight !== '' ? Number(zoneForm.maxOrderWeight) : null,
        estimatedDays: Number(zoneForm.estimatedDays || 3),
        priority: Number(zoneForm.priority || 0),
        isActive: zoneForm.isActive,
      };

      if (editingZone) {
        await ecommerceAdminApi.updateShippingZone(editingZone.id, payload);
        showToast('success', `Updated zone "${payload.zoneName}".`);
      } else {
        await ecommerceAdminApi.createShippingZone(payload);
        showToast('success', `Created zone "${payload.zoneName}".`);
      }
      setDrawerOpen(false);
      await loadZones();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save shipping zone');
    } finally {
      setSavingZone(false);
    }
  };

  const handleToggleZone = async (z: any) => {
    if (!canManage) return;
    try {
      await ecommerceAdminApi.toggleShippingZoneStatus(z.id, !z.isActive);
      showToast('success', `${z.zoneName} ${!z.isActive ? 'activated' : 'deactivated'}.`);
      await loadZones();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update zone status');
    }
  };

  const handleDeleteZone = async (z: any) => {
    if (!canManage) return;
    if (!window.confirm(`Delete shipping zone "${z.zoneName}"?`)) return;
    try {
      await ecommerceAdminApi.deleteShippingZone(z.id);
      showToast('success', `Deleted zone "${z.zoneName}".`);
      await loadZones();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete zone');
    }
  };

  const handleSaveMethod = async (m: any) => {
    if (!canManage) return;
    try {
      const res = await ecommerceAdminApi.updateShippingMethod(m.id, {
        name: m.name,
        charge: Number(m.charge || 0),
        estimatedDeliveryTime: m.estimatedDeliveryTime,
        isActive: Boolean(m.isActive),
      });
      setMethods((prev) => prev.map((it) => (it.id === m.id ? res.data : it)));
      showToast('success', `Saved method "${res.data.name}".`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update shipping method');
    }
  };

  const handleSaveCourier = async (c: any) => {
    if (!canManage) return;
    try {
      const res = await ecommerceAdminApi.updateCourierPartner(c.id, {
        isEnabled: Boolean(c.isEnabled),
        mode: c.mode || 'test',
        publicConfig: c.publicConfig || {},
        password: c._passwordInput || undefined,
      });
      setCouriers((prev) => prev.map((it) => (it.id === c.id ? res.data : it)));
      showToast('success', `Saved courier partner "${res.data.name}".`);
      await loadZones();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update courier partner');
    }
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await ecommerceAdminApi.calculateShipping({
        pincode: calcInput.pincode,
        cartValue: Number(calcInput.cartValue || 0),
        methodCode: calcInput.methodCode,
      });
      setCalcResult(res.data);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Calculation failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Shipping Zones
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Configure delivery regions, shipping charges and courier partner settings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadZones()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-surface"
          >
            <RiRefreshLine className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {canManage && (
            <button
              type="button"
              onClick={openCreateDrawer}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              <RiAddLine className="h-4 w-4" />
              Add Shipping Zone
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? <RiCheckLine className="h-4 w-4" /> : <RiErrorWarningLine className="h-4 w-4" />}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
            <RiCloseLine className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* A. Overview Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total Zones', value: stats.totalZones, cls: 'text-ink' },
          { label: 'Active Zones', value: stats.activeZones, cls: 'text-emerald-600' },
          { label: 'Inactive Zones', value: stats.inactiveZones, cls: 'text-slate-500' },
          { label: 'Free Shipping Zones', value: stats.freeShippingZones, cls: 'text-brand' },
          { label: 'Configured Couriers', value: stats.configuredCouriers, cls: 'text-indigo-600' },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">{c.label}</p>
            <p className={`mt-1 font-brand text-2xl font-bold ${c.cls}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'zones' as const, label: 'Shipping Zones' },
          { id: 'methods' as const, label: 'Shipping Methods' },
          { id: 'couriers' as const, label: 'Courier Partners' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-brand text-white'
                : 'border border-line bg-white text-ink-muted hover:bg-surface'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'zones' && (
        <>
          {/* Filter Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search zone, state, city, pincode..."
                className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
          </div>

          {/* Zones Table */}
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                    <th className="px-4 py-3">Zone Name</th>
                    <th className="px-4 py-3">Region</th>
                    <th className="px-4 py-3">Pincodes</th>
                    <th className="px-4 py-3">Charge</th>
                    <th className="px-4 py-3">Free Above</th>
                    <th className="px-4 py-3">ETA</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {zones.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-ink-muted">
                        <RiTruckLine className="mx-auto mb-2 h-8 w-8 text-[#94A3B8]" />
                        No shipping zones configured yet. Click &ldquo;Add Shipping Zone&rdquo; to create one.
                      </td>
                    </tr>
                  ) : (
                    zones.map((z) => (
                      <tr key={z.id} className="hover:bg-brand/5">
                        <td className="px-4 py-3 font-bold text-ink">{z.zoneName}</td>
                        <td className="px-4 py-3 text-ink-muted">
                          {[z.city, z.state, z.country].filter(Boolean).join(', ')}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">
                          {(z.pincodes || []).length > 0
                            ? `${z.pincodes.slice(0, 3).join(', ')}${z.pincodes.length > 3 ? ` +${z.pincodes.length - 3}` : ''}`
                            : 'State/All'}
                        </td>
                        <td className="px-4 py-3 font-semibold text-ink">₹{z.shippingCharge}</td>
                        <td className="px-4 py-3 text-ink-muted">
                          {z.freeShippingThreshold != null ? `₹${z.freeShippingThreshold}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-ink-muted">{z.estimatedDays} days</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            disabled={!canManage}
                            onClick={() => void handleToggleZone(z)}
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              z.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {z.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditDrawer(z)}
                              className="cursor-pointer rounded-lg border border-line px-2.5 py-1 font-semibold hover:border-brand"
                            >
                              <RiEditLine className="h-3.5 w-3.5" />
                            </button>
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteZone(z)}
                                className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 text-rose-600 hover:bg-rose-50"
                              >
                                <RiDeleteBin6Line className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} zones)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* Shipping Calculator Test */}
          <form onSubmit={handleCalculate} className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
            <h2 className="mb-3 flex items-center gap-2 font-brand text-base font-bold text-ink">
              <RiCalculatorLine className="h-4 w-4 text-brand" />
              Test Shipping Rate Calculator
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                value={calcInput.pincode}
                onChange={(e) => setCalcInput((p) => ({ ...p, pincode: e.target.value }))}
                placeholder="Pincode (e.g. 400001)"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={calcInput.cartValue}
                onChange={(e) => setCalcInput((p) => ({ ...p, cartValue: e.target.value }))}
                placeholder="Cart Value (₹)"
                className="rounded-xl border border-line px-3 py-2 text-xs"
              />
              <select
                value={calcInput.methodCode}
                onChange={(e) => setCalcInput((p) => ({ ...p, methodCode: e.target.value }))}
                className="rounded-xl border border-line px-3 py-2 text-xs"
              >
                {methods.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                Calculate Shipping
              </button>
            </div>
            {calcResult && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                Calculated Charge: <strong>₹{calcResult.shippingCharge}</strong>{' '}
                {calcResult.matchedZone ? `• Matched Zone: ${calcResult.matchedZone.zoneName}` : '• Fallback Default Rate'}
              </div>
            )}
          </form>
        </>
      )}

      {tab === 'methods' && (
        <div className="space-y-3">
          {methods.map((m) => (
            <div key={m.id} className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-ink-muted">Method Name</label>
                  <input
                    type="text"
                    value={m.name}
                    onChange={(e) =>
                      setMethods((prev) => prev.map((it) => (it.id === m.id ? { ...it, name: e.target.value } : it)))
                    }
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-ink-muted">Base Charge (₹)</label>
                  <input
                    type="number"
                    value={m.charge}
                    onChange={(e) =>
                      setMethods((prev) => prev.map((it) => (it.id === m.id ? { ...it, charge: e.target.value } : it)))
                    }
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-ink-muted">Estimated Time</label>
                  <input
                    type="text"
                    value={m.estimatedDeliveryTime}
                    onChange={(e) =>
                      setMethods((prev) =>
                        prev.map((it) => (it.id === m.id ? { ...it, estimatedDeliveryTime: e.target.value } : it))
                      )
                    }
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    checked={Boolean(m.isActive)}
                    onChange={(e) =>
                      setMethods((prev) => prev.map((it) => (it.id === m.id ? { ...it, isActive: e.target.checked } : it)))
                    }
                    className="h-4 w-4 accent-brand"
                  />
                  <span className="text-xs font-semibold">Active</span>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={!canManage}
                    onClick={() => void handleSaveMethod(m)}
                    className="w-full cursor-pointer rounded-xl bg-brand py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
                  >
                    Save Method
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'couriers' && (
        <div className="space-y-4">
          {couriers.map((c) => (
            <div key={c.id} className="rounded-2xl border border-line bg-white p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-brand text-lg font-bold text-ink">{c.name}</h3>
                  <p className="text-xs text-ink-muted">
                    Services: {(c.supportedServices || []).join(', ')} • Status: {c.status}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(c.isEnabled)}
                  onClick={() =>
                    setCouriers((prev) => prev.map((it) => (it.id === c.id ? { ...it, isEnabled: !it.isEnabled } : it)))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    c.isEnabled ? 'bg-brand' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                      c.isEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Mode</label>
                  <select
                    value={c.mode || 'test'}
                    onChange={(e) =>
                      setCouriers((prev) => prev.map((it) => (it.id === c.id ? { ...it, mode: e.target.value } : it)))
                    }
                    className="w-full rounded-xl border border-line px-3 py-2 text-xs"
                  >
                    <option value="test">Test</option>
                    <option value="live">Live</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">API User Email</label>
                  <input
                    type="text"
                    value={c.publicConfig?.email || ''}
                    onChange={(e) =>
                      setCouriers((prev) =>
                        prev.map((it) =>
                          it.id === c.id ? { ...it, publicConfig: { ...(it.publicConfig || {}), email: e.target.value } } : it
                        )
                      )
                    }
                    className="w-full rounded-xl border border-line px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    API Password {c.hasApiPassword ? `(${c.apiSecretMask})` : ''}
                  </label>
                  <input
                    type="password"
                    value={c._passwordInput || ''}
                    onChange={(e) =>
                      setCouriers((prev) =>
                        prev.map((it) => (it.id === c.id ? { ...it, _passwordInput: e.target.value } : it))
                      )
                    }
                    placeholder={c.hasApiPassword ? 'Leave blank to keep saved' : 'Enter API password'}
                    className="w-full rounded-xl border border-line px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!canManage}
                  onClick={() => void handleSaveCourier(c)}
                  className="cursor-pointer rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
                >
                  Save Courier Settings
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Right-Side Create/Edit Zone Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
          onClick={() => setDrawerOpen(false)}
        >
          <form
            onSubmit={handleSaveZone}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-brand text-xl font-bold text-ink">
                {editingZone ? 'Edit Shipping Zone' : 'Create Shipping Zone'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]">
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Zone Name *</label>
                <input
                  type="text"
                  value={zoneForm.zoneName}
                  onChange={(e) => setZoneForm((p) => ({ ...p, zoneName: e.target.value }))}
                  placeholder="e.g. Mumbai Metro"
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Country</label>
                  <input
                    type="text"
                    value={zoneForm.country}
                    onChange={(e) => setZoneForm((p) => ({ ...p, country: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">State</label>
                  <input
                    type="text"
                    value={zoneForm.state}
                    onChange={(e) => setZoneForm((p) => ({ ...p, state: e.target.value }))}
                    placeholder="Maharashtra"
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">City</label>
                  <input
                    type="text"
                    value={zoneForm.city}
                    onChange={(e) => setZoneForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">District</label>
                  <input
                    type="text"
                    value={zoneForm.district}
                    onChange={(e) => setZoneForm((p) => ({ ...p, district: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Pincodes (comma or space separated)</label>
                <textarea
                  rows={3}
                  value={zoneForm.pincodesText}
                  onChange={(e) => setZoneForm((p) => ({ ...p, pincodesText: e.target.value }))}
                  placeholder="400001, 400002, 400003"
                  className="w-full rounded-xl border border-line px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Shipping Charge (₹) *</label>
                  <input
                    type="number"
                    value={zoneForm.shippingCharge}
                    onChange={(e) => setZoneForm((p) => ({ ...p, shippingCharge: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Free Shipping Above (₹)</label>
                  <input
                    type="number"
                    value={zoneForm.freeShippingThreshold}
                    onChange={(e) => setZoneForm((p) => ({ ...p, freeShippingThreshold: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Estimated Days</label>
                  <input
                    type="number"
                    value={zoneForm.estimatedDays}
                    onChange={(e) => setZoneForm((p) => ({ ...p, estimatedDays: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Priority (0–100)</label>
                  <input
                    type="number"
                    value={zoneForm.priority}
                    onChange={(e) => setZoneForm((p) => ({ ...p, priority: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-2 font-semibold">
                <input
                  type="checkbox"
                  checked={zoneForm.isActive}
                  onChange={(e) => setZoneForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="h-4 w-4 accent-brand"
                />
                <span>Zone Active</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-line bg-surface px-5 py-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingZone}
                className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
              >
                {savingZone ? 'Saving...' : editingZone ? 'Save Zone' : 'Create Zone'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
