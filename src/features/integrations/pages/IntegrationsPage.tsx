import React, { useEffect, useMemo, useState } from 'react';
import {
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiRefreshLine,
  RiErrorWarningLine,
  RiSearchLine,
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
  const [waCopyBusy, setWaCopyBusy] = useState<string | null>(null);
  const [gstConfig, setGstConfig] = useState<SharedGstinConfig | null>(null);
  const [gstOpen, setGstOpen] = useState(false);
  const [gstKeyBusy, setGstKeyBusy] = useState(false);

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
      const [res, waRes, gstRes] = await Promise.allSettled([
        integrationsApi.getIntegrations(),
        integrationsApi.getWhatsApp(),
        integrationsApi.getGstin(),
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

      {/* Shared WhatsApp Business Card */}
      <div className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF7F4] text-[#3C9F89]">
              <RiWhatsappLine className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold text-ink">WhatsApp Business</h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                    waConfig?.connectionStatus === 'CONNECTED'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                  }`}
                >
                  {waConfig?.connectionStatus === 'CONNECTED' ? 'Connected' : 'Not Connected'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                Shared Meta Cloud API configuration used by both Ecommerce Admin and CRM Admin.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWaTestOpen(true)}
              disabled={!canManage}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#3C9F89] bg-white px-3.5 py-2 text-xs font-extrabold text-[#3C9F89] hover:bg-[#EBF7F4] disabled:opacity-50"
            >
              <RiWhatsappLine className="h-4 w-4" />
              Test WhatsApp
            </button>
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
              className="cursor-pointer rounded-xl bg-[#3C9F89] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#278B77] disabled:opacity-50"
            >
              Configure WhatsApp
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface p-3 text-[11px] sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Provider', value: waConfig?.provider || 'meta_cloud', mono: false },
            { label: 'Phone Number ID', value: waConfig?.phoneNumberId || '', mono: true },
            { label: 'WABA ID', value: waConfig?.businessAccountId || '', mono: true },
            { label: 'Meta App ID', value: waConfig?.metaAppId || '', mono: true },
            { label: 'API Version', value: waConfig?.apiVersion || 'v21.0', mono: true },
            { label: 'Webhook Callback URL', value: waConfig?.webhookCallbackUrl || '', mono: true },
          ].map((row) => (
            <div key={row.label} className="min-w-0">
              <span className="block text-ink-muted">{row.label}</span>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className={`truncate font-bold text-ink ${row.mono ? 'font-mono' : ''}`} title={row.value}>
                  {row.value || 'Not set'}
                </span>
                {row.value && (
                  <button
                    type="button"
                    onClick={() => void copyText(row.value, row.label)}
                    title={`Copy ${row.label}`}
                    aria-label={`Copy ${row.label}`}
                    className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted hover:border-[#3C9F89] hover:text-[#3C9F89]"
                  >
                    <RiFileCopyLine className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
          <div className="min-w-0">
            <span className="block text-ink-muted">Access Token</span>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="truncate font-mono font-bold text-ink">
                {waConfig?.accessTokenMasked || (waConfig?.hasAccessToken ? '••••••••' : 'Not set')}
              </span>
              {canManage && waConfig?.hasAccessToken && (
                <button
                  type="button"
                  disabled={waCopyBusy === 'accessToken'}
                  onClick={() => void copyWhatsAppSecret('accessToken', 'Access Token')}
                  title="Copy Access Token"
                  aria-label="Copy Access Token"
                  className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:opacity-50"
                >
                  <RiFileCopyLine className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
          <div className="min-w-0">
            <span className="block text-ink-muted">Webhook Verify Token</span>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="truncate font-mono font-bold text-ink">
                {waConfig?.webhookVerifyTokenMasked || (waConfig?.hasWebhookVerifyToken ? '••••••••' : 'Not set')}
              </span>
              {canManage && waConfig?.hasWebhookVerifyToken && (
                <button
                  type="button"
                  disabled={waCopyBusy === 'webhookVerifyToken'}
                  onClick={() => void copyWhatsAppSecret('webhookVerifyToken', 'Webhook Verify Token')}
                  title="Copy Webhook Verify Token"
                  aria-label="Copy Webhook Verify Token"
                  className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:opacity-50"
                >
                  <RiFileCopyLine className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Shared GSTINAPI.in Card */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF7F4] text-[#3C9F89]">
              <RiShieldCheckLine className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold text-ink">GSTINAPI.in</h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                    gstConfig?.connectionStatus === 'CONNECTED'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                  }`}
                >
                  {gstConfig?.connectionStatus === 'CONNECTED' ? 'Connected' : gstConfig?.enabled ? 'Not Verified' : 'Disabled'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                Centralized GST verification API key shared between CRM Admin and Ecommerce Admin.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={!canManage}
            onClick={() => setGstOpen(true)}
            className="cursor-pointer rounded-xl bg-[#3C9F89] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#278B77] disabled:opacity-50"
          >
            Configure
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface p-3 text-[11px] sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="block text-ink-muted">Category</span>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="font-bold text-ink">GST Verification</span>
              <button
                type="button"
                onClick={() => void copyText('GST Verification', 'Category')}
                title="Copy Category"
                aria-label="Copy Category"
                className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted hover:border-[#3C9F89] hover:text-[#3C9F89]"
              >
                <RiFileCopyLine className="h-3 w-3" />
              </button>
            </div>
          </div>
          <div>
            <span className="block text-ink-muted">API Key</span>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="truncate font-mono font-bold text-ink">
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
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-white text-ink-muted hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:opacity-50 cursor-pointer"
                >
                  <RiFileCopyLine className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          <div>
            <span className="block text-ink-muted">Last Verified</span>
            <span className="font-bold text-ink">
              {gstConfig?.lastSuccessAt ? new Date(gstConfig.lastSuccessAt).toLocaleString() : 'Never'}
            </span>
          </div>
          <div>
            <span className="block text-ink-muted">Tests (OK / Fail)</span>
            <span className="font-bold text-ink">
              {gstConfig?.successCount ?? 0} / {gstConfig?.failureCount ?? 0}
            </span>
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
    </div>
  );
};
