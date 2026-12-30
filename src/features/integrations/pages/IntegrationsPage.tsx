import React, { useEffect, useMemo, useState } from 'react';
import {
  RiBankCardLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiRefreshLine,
  RiErrorWarningLine,
  RiSearchLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { integrationsApi } from '@/features/integrations/api/integrations.api';
import { useAdminAuth } from '@/features/auth/context/AuthContext';
import { IntegrationGrid } from '../components/IntegrationGrid';
import { IntegrationDrawer } from '../components/IntegrationDrawer';
import { WhatsAppBusinessDrawer, type SharedWhatsAppConfig, type WhatsAppSavePayload } from '../components/WhatsAppBusinessDrawer';
import { TestWhatsAppModal } from '../components/TestWhatsAppModal';
import { GstinApiDrawer, type SharedGstinConfig } from '../components/GstinApiDrawer';
import { RazorpayDrawer, type SharedRazorpayConfig } from '../components/RazorpayDrawer';
import { type IntegrationItem } from '../lib/integrations';

export const IntegrationsPage: React.FC = () => {
  const { hasPermission } = useAdminAuth();
  const canManage = hasPermission('integrations.manage');

  const [categories, setCategories] = useState<{ id: string; label: string }[]>([]);
  const [items, setItems] = useState<IntegrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [togglingProvider, setTogglingProvider] = useState<string | null>(null);

  // Drawer state
  const [drawerProvider, setDrawerProvider] = useState<IntegrationItem | null>(null);
  const [drawerEnvironment, setDrawerEnvironment] = useState<'test' | 'live'>('test');
  const [drawerEnabled, setDrawerEnabled] = useState<boolean>(true);
  const [drawerValues, setDrawerValues] = useState<Record<string, any>>({});
  const [drawerSaving, setDrawerSaving] = useState(false);
  const [drawerAuditLogs, setDrawerAuditLogs] = useState<any[]>([]);
  const [waConfig, setWaConfig] = useState<SharedWhatsAppConfig | null>(null);
  const [waOpen, setWaOpen] = useState(false);
  const [waTestOpen, setWaTestOpen] = useState(false);
  const [waLoading, setWaLoading] = useState(false);
  const [waToggling, setWaToggling] = useState(false);
  const [waCopyBusy, setWaCopyBusy] = useState<string | null>(null);
  const [gstConfig, setGstConfig] = useState<SharedGstinConfig | null>(null);
  const [gstOpen, setGstOpen] = useState(false);
  const [gstKeyBusy, setGstKeyBusy] = useState(false);
  const [gstTesting, setGstTesting] = useState(false);
  const [gstToggling, setGstToggling] = useState(false);
  const [rzpConfig, setRzpConfig] = useState<SharedRazorpayConfig | null>(null);
  const [rzpOpen, setRzpOpen] = useState(false);
  const [rzpTesting, setRzpTesting] = useState(false);
  const [rzpToggling, setRzpToggling] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const copyText = async (value: string | undefined | null, label: string) => {
    const text = String(value ?? '').trim();
    if (!text) {
      showToast('error', `${label} is empty.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('success', 'Copied successfully');
    } catch {
      showToast('error', `Failed to copy ${label}.`);
    }
  };

  const copyWhatsAppSecret = async (field: 'accessToken' | 'webhookVerifyToken', label: string) => {
    setWaCopyBusy(field);
    try {
      const res = await integrationsApi.revealWhatsApp(field);
      const value = res.data?.value || '';
      if (!value) throw new Error(`${label} unavailable.`);
      await navigator.clipboard.writeText(value);
      showToast('success', 'Copied successfully');
    } catch (err: any) {
      showToast('error', err?.message || `Failed to copy ${label}.`);
    } finally {
      setWaCopyBusy(null);
    }
  };

  const loadIntegrations = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, waRes, gstRes, rzpRes] = await Promise.allSettled([
        integrationsApi.getIntegrations(),
        integrationsApi.getWhatsApp(),
        integrationsApi.getGstin(),
        integrationsApi.getRazorpay(),
      ]);
      if (res.status === 'fulfilled') {
        setCategories(res.value.data.categories || []);
        setItems(res.value.data.items || []);
      } else {
        setError(res.reason instanceof Error ? res.reason.message : 'Failed to load integrations');
      }
      if (waRes.status === 'fulfilled') {
        setWaConfig(waRes.value.data?.config || null);
      }
      if (gstRes.status === 'fulfilled') {
        setGstConfig(gstRes.value.data?.config || null);
      }
      if (rzpRes.status === 'fulfilled') {
        setRzpConfig(rzpRes.value.data?.config || null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadIntegrations();
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== 'ALL' && item.category !== activeCategory) return false;
      if (q) {
        return (
          item.displayName.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.provider.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, activeCategory, search]);

  const stats = useMemo(() => {
    return {
      connected: items.filter((i) => i.status === 'CONNECTED').length,
      attention: items.filter((i) => i.status === 'ERROR' || i.status === 'DISCONNECTED').length,
      notConfigured: items.filter((i) => i.status === 'NOT_CONFIGURED').length,
      disabled: items.filter((i) => i.status === 'DISABLED').length,
    };
  }, [items]);

  const openDrawer = async (item: IntegrationItem) => {
    setDrawerProvider(item);
    setDrawerEnvironment(item.environment || 'test');
    setDrawerEnabled(item.status === 'NOT_CONFIGURED' ? true : item.isEnabled);
    const initial: Record<string, any> = {};
    for (const f of item.fields) {
      if (!f.secret) {
        initial[f.key] = item.publicConfig?.[f.key] ?? (f.options?.[0]?.value || '');
      } else {
        initial[f.key] = '';
      }
    }
    setDrawerValues(initial);
    setDrawerAuditLogs([]);

    try {
      const detail = await integrationsApi.getIntegration(item.provider);
      setDrawerAuditLogs(detail.data.auditLogs || []);
    } catch {
      // non-blocking
    }
  };

  const handleSave = async (andTest = false) => {
    if (!drawerProvider) return;
    setDrawerSaving(true);
    try {
      const res = await integrationsApi.configureIntegration(drawerProvider.provider, {
        environment: drawerEnvironment,
        isEnabled: drawerEnabled,
        config: drawerValues,
      });

      let updatedItem: IntegrationItem = res.data;
      if (andTest) {
        const testRes = await integrationsApi.testIntegration(drawerProvider.provider);
        updatedItem = testRes.data.integration;
        showToast(
          testRes.data.ok ? 'success' : 'error',
          testRes.data.message ||
            (testRes.data.ok ? 'Connection verified' : 'Connection test failed'),
        );
      } else {
        showToast('success', `${drawerProvider.displayName} configuration saved securely.`);
      }

      setItems((prev) =>
        prev.map((it) => (it.provider === updatedItem.provider ? updatedItem : it)),
      );
      setDrawerProvider(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save configuration');
    } finally {
      setDrawerSaving(false);
    }
  };

  const handleTest = async (item: IntegrationItem) => {
    setTestingProvider(item.provider);
    try {
      const res = await integrationsApi.testIntegration(item.provider);
      const updatedItem = res.data.integration;
      setItems((prev) =>
        prev.map((it) => (it.provider === updatedItem.provider ? updatedItem : it)),
      );
      showToast(res.data.ok ? 'success' : 'error', `${item.displayName}: ${res.data.message}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Connection test failed');
    } finally {
      setTestingProvider(null);
    }
  };

  const handleToggleStatus = async (item: IntegrationItem) => {
    if (!canManage) return;
    setTogglingProvider(item.provider);
    try {
      const res = await integrationsApi.toggleIntegrationStatus(item.provider, !item.isEnabled);
      const updatedItem = res.data;
      setItems((prev) =>
        prev.map((it) => (it.provider === updatedItem.provider ? updatedItem : it)),
      );
      showToast(
        'success',
        `${item.displayName} ${updatedItem.isEnabled ? 'enabled' : 'disabled'}.`,
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setTogglingProvider(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">Integrations</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Connect payment gateways, shipping carriers, cloud storage, notifications, and AI
            services with encrypted secret storage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadIntegrations()}
          disabled={loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-2xs transition hover:bg-surface disabled:opacity-50"
        >
          <RiRefreshLine className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Status
        </button>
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
          <button
            type="button"
            onClick={() => setToast(null)}
            className="cursor-pointer opacity-70 hover:opacity-100"
          >
            <RiCloseLine className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">Connected</p>
          <p className="mt-1 font-brand text-2xl font-bold text-emerald-600">{stats.connected}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
            Needs Attention
          </p>
          <p className="mt-1 font-brand text-2xl font-bold text-amber-600">{stats.attention}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
            Not Configured
          </p>
          <p className="mt-1 font-brand text-2xl font-bold text-ink">{stats.notConfigured}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">Disabled</p>
          <p className="mt-1 font-brand text-2xl font-bold text-ink-muted">{stats.disabled}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('ALL')}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeCategory === 'ALL'
                ? 'bg-brand text-white'
                : 'bg-[#F5F5F5] text-ink-muted hover:bg-line'
            }`}
          >
            All ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory === cat.id
                  ? 'bg-brand text-white'
                  : 'bg-[#F5F5F5] text-ink-muted hover:bg-line'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#949494]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search providers..."
            className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-sm text-ink focus:border-brand-dark focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Shared WhatsApp Business, GSTINAPI.in & Razorpay Compact Cards (matching IntegrationGrid design) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* WhatsApp Business Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-2xs transition hover:border-[#D5D5D5]">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand-dark">
                  <RiWhatsappLine className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-brand text-base font-bold text-ink">WhatsApp Business</h2>
                  <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    Notifications
                  </span>
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  waConfig?.connectionStatus === 'CONNECTED'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : waConfig?.enabled
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    waConfig?.connectionStatus === 'CONNECTED'
                      ? 'bg-emerald-500'
                      : waConfig?.enabled
                        ? 'bg-amber-500'
                        : 'bg-slate-400'
                  }`}
                />
                {waConfig?.connectionStatus === 'CONNECTED'
                  ? 'Connected'
                  : 'Configuration Missing'}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Send invoices, vouchers, order updates and customer notifications through WhatsApp.
            </p>

            <div className="mt-3 space-y-1.5 rounded-xl border border-line bg-surface p-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">Provider</span>
                <span className="truncate font-semibold text-ink">Meta Cloud API</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">Phone Number ID</span>
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate font-mono font-semibold text-ink" title={waConfig?.phoneNumberId || ''}>
                    {waConfig?.phoneNumberId || 'Not set'}
                  </span>
                  {waConfig?.phoneNumberId && (
                    <button
                      type="button"
                      onClick={() => void copyText(waConfig.phoneNumberId, 'Phone Number ID')}
                      title="Copy Phone Number ID"
                      aria-label="Copy Phone Number ID"
                      className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89]"
                    >
                      <RiFileCopyLine className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">WABA ID</span>
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate font-mono font-semibold text-ink" title={waConfig?.businessAccountId || ''}>
                    {waConfig?.businessAccountId || 'Not set'}
                  </span>
                  {waConfig?.businessAccountId && (
                    <button
                      type="button"
                      onClick={() => void copyText(waConfig.businessAccountId, 'WABA ID')}
                      title="Copy WABA ID"
                      aria-label="Copy WABA ID"
                      className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89]"
                    >
                      <RiFileCopyLine className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">API Version</span>
                <span className="truncate font-mono font-semibold text-ink">{waConfig?.apiVersion || 'v21.0'}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">Access Token</span>
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate font-mono font-semibold text-ink">
                    {waConfig?.accessTokenMasked || (waConfig?.hasAccessToken ? '••••••••' : 'Not set')}
                  </span>
                  {canManage && waConfig?.hasAccessToken && (
                    <button
                      type="button"
                      disabled={waCopyBusy === 'accessToken'}
                      onClick={() => void copyWhatsAppSecret('accessToken', 'Access Token')}
                      title="Copy Access Token"
                      aria-label="Copy Access Token"
                      className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:opacity-50"
                    >
                      <RiFileCopyLine className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <span>
                Last Verified:{' '}
                {waConfig?.lastSuccessAt ? new Date(waConfig.lastSuccessAt).toLocaleString() : 'Never'}
              </span>
              <span>
                Tests: <strong className="text-ink">{waConfig?.successCount ?? 0}</strong> /{' '}
                <strong className="text-ink">{waConfig?.failureCount ?? 0}</strong>
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2F2F2] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setWaOpen(true);
                  setWaLoading(true);
                  void integrationsApi
                    .getWhatsApp()
                    .then((r) => setWaConfig(r.data?.config || null))
                    .catch(() => undefined)
                    .finally(() => setWaLoading(false));
                }}
                disabled={!canManage}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RiSettings3Line className="h-3.5 w-3.5" />
                Configure WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setWaTestOpen(true)}
                disabled={!canManage}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RiWhatsappLine className="h-3.5 w-3.5 text-[#3C9F89]" />
                Test WhatsApp
              </button>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={Boolean(waConfig?.enabled)}
              aria-label="Toggle WhatsApp Business"
              disabled={!canManage || waToggling || !waConfig?.hasAccessToken}
              onClick={async () => {
                if (!waConfig || waToggling) return;
                setWaToggling(true);
                try {
                  const res = await integrationsApi.saveWhatsApp({ enabled: !waConfig.enabled });
                  setWaConfig(res.data?.config || null);
                  showToast('success', `WhatsApp Business ${res.data?.config?.enabled ? 'enabled' : 'disabled'}.`);
                } catch (err: any) {
                  showToast('error', err?.message || 'Failed to update WhatsApp Business status.');
                } finally {
                  setWaToggling(false);
                }
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                waConfig?.enabled ? 'bg-brand' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                  waConfig?.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* GSTINAPI.in Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-2xs transition hover:border-[#D5D5D5]">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand-dark">
                  <RiShieldCheckLine className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-brand text-base font-bold text-ink">GSTINAPI.in</h2>
                  <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    GST Verification
                  </span>
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  gstConfig?.connectionStatus === 'CONNECTED'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : gstConfig?.enabled
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    gstConfig?.connectionStatus === 'CONNECTED'
                      ? 'bg-emerald-500'
                      : gstConfig?.enabled
                        ? 'bg-amber-500'
                        : 'bg-slate-400'
                  }`}
                />
                {gstConfig?.connectionStatus === 'CONNECTED'
                  ? 'Connected'
                  : gstConfig?.enabled
                    ? 'Not Verified'
                    : 'Not Configured'}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              GST registration verification service shared between CRM Admin and Ecommerce Admin.
            </p>

            <div className="mt-3 space-y-1.5 rounded-xl border border-line bg-surface p-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">Category</span>
                <span className="truncate font-semibold text-ink">GST Verification</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">API Key</span>
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate font-mono font-semibold text-ink">
                    {gstConfig?.apiKeyMasked || 'Not set'}
                  </span>
                  {canManage && gstConfig?.hasApiKey && (
                    <button
                      type="button"
                      disabled={gstKeyBusy}
                      onClick={async () => {
                        setGstKeyBusy(true);
                        try {
                          const key = (await integrationsApi.revealGstin()).data?.apiKey || '';
                          if (!key) throw new Error('API key unavailable.');
                          await navigator.clipboard.writeText(key);
                          showToast('success', 'Copied successfully');
                        } catch (err: any) {
                          showToast('error', err?.message || 'Failed to copy API Key.');
                        } finally {
                          setGstKeyBusy(false);
                        }
                      }}
                      title="Copy API Key"
                      aria-label="Copy API Key"
                      className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:opacity-50"
                    >
                      <RiFileCopyLine className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <span>
                Last Verified:{' '}
                {gstConfig?.lastSuccessAt ? new Date(gstConfig.lastSuccessAt).toLocaleString() : 'Never'}
              </span>
              <span>
                Tests: <strong className="text-ink">{gstConfig?.successCount ?? 0}</strong> /{' '}
                <strong className="text-ink">{gstConfig?.failureCount ?? 0}</strong>
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2F2F2] pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGstOpen(true)}
                disabled={!canManage}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RiSettings3Line className="h-3.5 w-3.5" />
                Configure
              </button>
              <button
                type="button"
                disabled={!canManage || gstTesting || !gstConfig?.hasApiKey}
                onClick={async () => {
                  if (gstTesting) return;
                  setGstTesting(true);
                  try {
                    const res = await integrationsApi.testGstin();
                    if (res.data?.config) setGstConfig(res.data.config);
                    showToast('success', res.data?.message || 'GSTINAPI connection successful.');
                  } catch (err: any) {
                    showToast('error', err?.message || 'GSTINAPI connection test failed.');
                    void integrationsApi.getGstin().then((r) => setGstConfig(r.data?.config || null)).catch(() => undefined);
                  } finally {
                    setGstTesting(false);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RiRefreshLine className={`h-3.5 w-3.5 ${gstTesting ? 'animate-spin' : ''}`} />
                {gstTesting ? 'Testing...' : 'Test'}
              </button>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={Boolean(gstConfig?.enabled)}
              aria-label="Toggle GSTINAPI.in"
              disabled={!canManage || gstToggling || !gstConfig?.hasApiKey}
              onClick={async () => {
                if (!gstConfig || gstToggling) return;
                setGstToggling(true);
                try {
                  const res = await integrationsApi.saveGstin({ enabled: !gstConfig.enabled });
                  setGstConfig(res.data?.config || null);
                  showToast('success', `GSTINAPI.in ${res.data?.config?.enabled ? 'enabled' : 'disabled'}.`);
                } catch (err: any) {
                  showToast('error', err?.message || 'Failed to update GSTINAPI.in status.');
                } finally {
                  setGstToggling(false);
                }
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                gstConfig?.enabled ? 'bg-brand' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                  gstConfig?.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Razorpay Payment Gateway Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-2xs transition hover:border-[#D5D5D5]">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand-dark">
                  <RiBankCardLine className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-brand text-base font-bold text-ink">Razorpay</h2>
                  <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    Payment Gateway
                  </span>
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  rzpConfig?.connectionStatus === 'CONNECTED'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : rzpConfig?.connectionStatus === 'AUTH_FAILED'
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : rzpConfig?.connectionStatus === 'DISABLED'
                        ? 'border-slate-200 bg-slate-100 text-slate-600'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    rzpConfig?.connectionStatus === 'CONNECTED'
                      ? 'bg-emerald-500'
                      : rzpConfig?.connectionStatus === 'AUTH_FAILED'
                        ? 'bg-rose-500'
                        : rzpConfig?.connectionStatus === 'DISABLED'
                          ? 'bg-slate-400'
                          : 'bg-amber-500'
                  }`}
                />
                {rzpConfig?.connectionStatus === 'CONNECTED'
                  ? 'Connected'
                  : rzpConfig?.connectionStatus === 'AUTH_FAILED'
                    ? 'Auth Failed'
                    : rzpConfig?.connectionStatus === 'DISABLED'
                      ? 'Disabled'
                      : 'Configuration Missing'}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Accept and manage online payments securely.
            </p>

            {rzpConfig?.lastErrorAt && rzpConfig?.connectionStatus === 'AUTH_FAILED' && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {rzpConfig.lastError || 'Authentication failed'}
              </div>
            )}

            <div className="mt-3 space-y-1.5 rounded-xl border border-line bg-surface p-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">Environment</span>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold tracking-wide ${
                    rzpConfig?.environment === 'live'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {rzpConfig?.environment === 'live' ? 'LIVE MODE' : 'TEST MODE'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-ink-muted">Active Key ID</span>
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate font-mono font-semibold text-ink">
                    {rzpConfig?.activeKeyId || 'Not set'}
                  </span>
                  {rzpConfig?.activeKeyId && (
                    <button
                      type="button"
                      onClick={() => void copyText(rzpConfig.activeKeyId, 'Active Key ID')}
                      title="Copy Active Key ID"
                      aria-label="Copy Active Key ID"
                      className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89]"
                    >
                      <RiFileCopyLine className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <span>
                Last Verified:{' '}
                {rzpConfig?.lastSuccessAt ? new Date(rzpConfig.lastSuccessAt).toLocaleString() : 'Never'}
              </span>
              <span>
                Tests: <strong className="text-ink">{rzpConfig?.successCount ?? 0}</strong> /{' '}
                <strong className="text-ink">{rzpConfig?.failureCount ?? 0}</strong>
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2F2F2] pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRzpOpen(true)}
                disabled={!canManage}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RiSettings3Line className="h-3.5 w-3.5" />
                Configure
              </button>
              <button
                type="button"
                disabled={!canManage || rzpTesting || !rzpConfig?.activeKeyId}
                onClick={async () => {
                  if (rzpTesting) return;
                  setRzpTesting(true);
                  try {
                    const res = await integrationsApi.testRazorpay(rzpConfig?.environment);
                    if (res.data?.config) setRzpConfig(res.data.config);
                    showToast('success', res.data?.message || 'Razorpay connection verified.');
                  } catch (err: any) {
                    showToast('error', err?.message || 'Razorpay connection test failed.');
                    void integrationsApi.getRazorpay().then((r) => setRzpConfig(r.data?.config || null)).catch(() => undefined);
                  } finally {
                    setRzpTesting(false);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RiRefreshLine className={`h-3.5 w-3.5 ${rzpTesting ? 'animate-spin' : ''}`} />
                {rzpTesting ? 'Testing...' : 'Test'}
              </button>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={Boolean(rzpConfig?.enabled)}
              aria-label="Toggle Razorpay"
              disabled={!canManage || rzpToggling || !rzpConfig}
              onClick={async () => {
                if (!rzpConfig || rzpToggling) return;
                setRzpToggling(true);
                try {
                  const res = await integrationsApi.saveRazorpay({ enabled: !rzpConfig.enabled });
                  setRzpConfig(res.data?.config || null);
                  showToast('success', `Razorpay ${res.data?.config?.enabled ? 'enabled' : 'disabled'}.`);
                } catch (err: any) {
                  showToast('error', err?.message || 'Failed to update Razorpay status.');
                } finally {
                  setRzpToggling(false);
                }
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                rzpConfig?.enabled ? 'bg-brand' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                  rzpConfig?.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      <IntegrationGrid
        loading={loading}
        filteredItems={filteredItems}
        testingProvider={testingProvider}
        togglingProvider={togglingProvider}
        categories={categories}
        openDrawer={openDrawer}
        canManage={canManage}
        handleTest={handleTest}
        handleToggleStatus={handleToggleStatus}
        showToast={showToast}
      />

      {/* Right-Side Configuration Drawer */}
      {drawerProvider && (
        <IntegrationDrawer
          drawerProvider={drawerProvider}
          setDrawerProvider={setDrawerProvider}
          drawerEnabled={drawerEnabled}
          setDrawerEnabled={setDrawerEnabled}
          setDrawerEnvironment={setDrawerEnvironment}
          drawerEnvironment={drawerEnvironment}
          drawerValues={drawerValues}
          setDrawerValues={setDrawerValues}
          drawerAuditLogs={drawerAuditLogs}
          drawerSaving={drawerSaving}
          handleSave={handleSave}
          showToast={showToast}
        />
      )}
      {/* Shared WhatsApp Business Drawer */}
      <WhatsAppBusinessDrawer
        open={waOpen}
        onClose={() => setWaOpen(false)}
        config={waConfig}
        loading={waLoading}
        onSave={async (payload: WhatsAppSavePayload) => {
          const res = await integrationsApi.saveWhatsApp(payload);
          setWaConfig(res.data?.config || null);
          showToast('success', 'WhatsApp Business configuration saved.');
        }}
        onTest={async () => {
          try {
            const res = await integrationsApi.testWhatsApp();
            if (res.data?.config) setWaConfig(res.data.config);
            return { ok: true, message: res.data?.message || 'WhatsApp connection successful.' };
          } catch (err: any) {
            void integrationsApi.getWhatsApp().then((r) => setWaConfig(r.data?.config || null)).catch(() => undefined);
            return { ok: false, message: err?.message || 'WhatsApp connection test failed.' };
          }
        }}
      />
      <TestWhatsAppModal
        open={waTestOpen}
        onClose={() => setWaTestOpen(false)}
        onSend={async (payload) => {
          try {
            const res = await integrationsApi.sendTestWhatsApp(payload);
            if (res.data?.config) setWaConfig(res.data.config);
            showToast('success', res.data?.message || 'Test WhatsApp message sent successfully.');
            return {
              ok: true,
              message: res.data?.message || 'Test WhatsApp message sent successfully.',
              messageId: res.data?.messageId,
            };
          } catch (err: any) {
            void integrationsApi.getWhatsApp().then((r) => setWaConfig(r.data?.config || null)).catch(() => undefined);
            return { ok: false, message: err?.message || 'Failed to send test WhatsApp message.' };
          }
        }}
      />
      <GstinApiDrawer
        open={gstOpen}
        onClose={() => setGstOpen(false)}
        config={gstConfig}
        onSave={async (payload) => {
          const res = await integrationsApi.saveGstin(payload);
          setGstConfig(res.data?.config || null);
          showToast('success', 'GSTINAPI.in configuration saved.');
        }}
        onTest={async () => {
          try {
            const res = await integrationsApi.testGstin();
            if (res.data?.config) setGstConfig(res.data.config);
            return { ok: true, message: res.data?.message || 'GSTINAPI connection successful.' };
          } catch (err: any) {
            void integrationsApi.getGstin().then((r) => setGstConfig(r.data?.config || null)).catch(() => undefined);
            return { ok: false, message: err?.message || 'GSTINAPI connection test failed.' };
          }
        }}
      />
      <RazorpayDrawer
        open={rzpOpen}
        onClose={() => setRzpOpen(false)}
        config={rzpConfig}
        onToast={showToast}
        onSave={async (payload) => {
          const res = await integrationsApi.saveRazorpay(payload);
          setRzpConfig(res.data?.config || null);
          showToast('success', `Razorpay configuration saved (${(res.data?.config?.environment || 'test').toUpperCase()} MODE).`);
        }}
        onTest={async (env) => {
          try {
            const res = await integrationsApi.testRazorpay(env);
            if (res.data?.config) setRzpConfig(res.data.config);
            return { ok: true, message: res.data?.message || 'Razorpay connection verified.' };
          } catch (err: any) {
            void integrationsApi.getRazorpay().then((r) => setRzpConfig(r.data?.config || null)).catch(() => undefined);
            return { ok: false, message: err?.message || 'Razorpay connection test failed.' };
          }
        }}
      />
    </div>
  );
};
