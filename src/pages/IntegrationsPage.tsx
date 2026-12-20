import React, { useEffect, useMemo, useState } from 'react';
import {
  RiBankCardLine,
  RiTruckLine,
  RiCloudLine,
  RiNotification3Line,
  RiLineChartLine,
  RiShareForwardLine,
  RiSparkling2Line,
  RiPlugLine,
  RiCheckLine,
  RiCloseLine,
  RiRefreshLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiErrorWarningLine,
  RiSearchLine,
  RiHistoryLine,
  type RemixiconComponentType,
} from '@remixicon/react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { useAdminAuth } from '../context/AuthContext';

interface IntegrationField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'number' | 'select' | 'textarea';
  required: boolean;
  secret: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

interface IntegrationItem {
  provider: string;
  category: string;
  displayName: string;
  description: string;
  supportsEnvironment: boolean;
  fields: IntegrationField[];
  environment: 'test' | 'live';
  isEnabled: boolean;
  status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR' | 'NOT_CONFIGURED' | 'DISABLED';
  source: string;
  publicConfig: Record<string, any>;
  secretMasks: Record<string, string>;
  hasSecrets: Record<string, boolean>;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  updatedAt: string | null;
  auditLogs?: any[];
}

const CATEGORY_ICONS: Record<string, RemixiconComponentType> = {
  PAYMENT: RiBankCardLine,
  SHIPPING: RiTruckLine,
  CLOUD_STORAGE: RiCloudLine,
  NOTIFICATIONS: RiNotification3Line,
  ANALYTICS: RiLineChartLine,
  SOCIAL_MARKETING: RiShareForwardLine,
  AI_SERVICES: RiSparkling2Line,
};

const STATUS_BADGE: Record<
  IntegrationItem['status'],
  { label: string; cls: string; dot: string }
> = {
  CONNECTED: {
    label: 'Connected',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  DISCONNECTED: {
    label: 'Disconnected',
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  ERROR: {
    label: 'Error',
    cls: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
  NOT_CONFIGURED: {
    label: 'Not Configured',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
  DISABLED: {
    label: 'Disabled',
    cls: 'bg-zinc-100 text-zinc-500 border-zinc-200',
    dot: 'bg-zinc-400',
  },
};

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

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadIntegrations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ecommerceAdminApi.getIntegrations();
      setCategories(res.data.categories || []);
      setItems(res.data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load integrations');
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
      const detail = await ecommerceAdminApi.getIntegration(item.provider);
      setDrawerAuditLogs(detail.data.auditLogs || []);
    } catch {
      // non-blocking
    }
  };

  const handleSave = async (andTest = false) => {
    if (!drawerProvider) return;
    setDrawerSaving(true);
    try {
      const res = await ecommerceAdminApi.configureIntegration(drawerProvider.provider, {
        environment: drawerEnvironment,
        isEnabled: drawerEnabled,
        config: drawerValues,
      });

      let updatedItem: IntegrationItem = res.data;
      if (andTest) {
        const testRes = await ecommerceAdminApi.testIntegration(drawerProvider.provider);
        updatedItem = testRes.data.integration;
        showToast(
          testRes.data.ok ? 'success' : 'error',
          testRes.data.message || (testRes.data.ok ? 'Connection verified' : 'Connection test failed')
        );
      } else {
        showToast('success', `${drawerProvider.displayName} configuration saved securely.`);
      }

      setItems((prev) =>
        prev.map((it) => (it.provider === updatedItem.provider ? updatedItem : it))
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
      const res = await ecommerceAdminApi.testIntegration(item.provider);
      const updatedItem = res.data.integration;
      setItems((prev) =>
        prev.map((it) => (it.provider === updatedItem.provider ? updatedItem : it))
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
      const res = await ecommerceAdminApi.toggleIntegrationStatus(item.provider, !item.isEnabled);
      const updatedItem = res.data;
      setItems((prev) =>
        prev.map((it) => (it.provider === updatedItem.provider ? updatedItem : it))
      );
      showToast(
        'success',
        `${item.displayName} ${updatedItem.isEnabled ? 'enabled' : 'disabled'}.`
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
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Integrations
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Connect payment gateways, shipping carriers, cloud storage, notifications, and AI services with encrypted secret storage.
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
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer opacity-70 hover:opacity-100">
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
          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">Needs Attention</p>
          <p className="mt-1 font-brand text-2xl font-bold text-amber-600">{stats.attention}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">Not Configured</p>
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

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-56 animate-pulse rounded-2xl border border-line bg-white p-5">
              <div className="h-5 w-1/2 rounded bg-slate-100" />
              <div className="mt-3 h-3 w-full rounded bg-slate-100" />
              <div className="mt-2 h-3 w-3/4 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-10 text-center">
          <RiPlugLine className="mx-auto h-10 w-10 text-[#949494]" />
          <p className="mt-3 font-brand text-lg font-semibold text-ink">
            No matching integrations
          </p>
          <p className="mt-1 text-sm text-ink-muted">Try clearing your category filter or search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const Icon = CATEGORY_ICONS[item.category] || RiPlugLine;
            const badge = STATUS_BADGE[item.status] || STATUS_BADGE.NOT_CONFIGURED;
            const isTesting = testingProvider === item.provider;
            const isToggling = togglingProvider === item.provider;

            return (
              <div
                key={item.provider}
                className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-2xs transition hover:border-[#D5D5D5]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand-dark">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="font-brand text-base font-bold text-ink">
                          {item.displayName}
                        </h2>
                        <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                          {categories.find((c) => c.id === item.category)?.label || item.category}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${badge.cls}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{item.description}</p>

                  {item.lastError && item.status === 'ERROR' && (
                    <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {item.lastError}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    {item.supportsEnvironment && item.status !== 'NOT_CONFIGURED' && (
                      <span>
                        Mode:{' '}
                        <strong className="uppercase text-ink">{item.environment}</strong>
                      </span>
                    )}
                    <span>
                      Last check:{' '}
                      {item.lastCheckedAt
                        ? new Date(item.lastCheckedAt).toLocaleString()
                        : 'Never'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2F2F2] pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void openDrawer(item)}
                      disabled={!canManage}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RiSettings3Line className="h-3.5 w-3.5" />
                      Configure
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleTest(item)}
                      disabled={!canManage || isTesting || item.status === 'NOT_CONFIGURED'}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RiRefreshLine className={`h-3.5 w-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                      {isTesting ? 'Testing...' : 'Test'}
                    </button>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.isEnabled}
                    aria-label={`Toggle ${item.displayName}`}
                    disabled={!canManage || isToggling || item.status === 'NOT_CONFIGURED'}
                    onClick={() => void handleToggleStatus(item)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      item.isEnabled ? 'bg-brand' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                        item.isEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Right-Side Configuration Drawer */}
      {drawerProvider && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg">
            {/* Sticky Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-brand text-xl font-bold text-ink">
                  Configure {drawerProvider.displayName}
                </h2>
                <p className="text-xs text-ink-muted">
                  Secrets are AES-256-GCM encrypted and never returned to the browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerProvider(null)}
                className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <div className="flex items-center justify-between rounded-xl border border-line bg-surface p-3.5">
                <div>
                  <p className="text-sm font-semibold text-ink">Integration Active</p>
                  <p className="text-xs text-ink-muted">Enable this provider for live traffic</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={drawerEnabled}
                  onClick={() => setDrawerEnabled((v) => !v)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    drawerEnabled ? 'bg-brand' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                      drawerEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {drawerProvider.supportsEnvironment && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Environment Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['test', 'live'] as const).map((env) => (
                      <button
                        key={env}
                        type="button"
                        onClick={() => setDrawerEnvironment(env)}
                        className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold uppercase transition ${
                          drawerEnvironment === env
                            ? 'border-brand-dark bg-mint text-brand-dark'
                            : 'border-line bg-white text-ink-muted'
                        }`}
                      >
                        {env}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {drawerProvider.fields.map((field) => {
                const hasExistingSecret = field.secret && drawerProvider.hasSecrets?.[field.key];
                const mask = drawerProvider.secretMasks?.[field.key];

                return (
                  <div key={field.key}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-ink">
                        {field.label}
                        {field.required && !hasExistingSecret && (
                          <span className="ml-1 text-rose-500">*</span>
                        )}
                      </label>
                      {hasExistingSecret && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <RiShieldCheckLine className="h-3 w-3" />
                          Saved ({mask})
                        </span>
                      )}
                    </div>

                    {field.type === 'select' ? (
                      <select
                        value={drawerValues[field.key] ?? ''}
                        onChange={(e) =>
                          setDrawerValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-dark focus:outline-none"
                      >
                        {(field.options || []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        rows={4}
                        value={drawerValues[field.key] ?? ''}
                        onChange={(e) =>
                          setDrawerValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={
                          hasExistingSecret
                            ? 'Leave blank to keep existing encrypted credential'
                            : field.placeholder
                        }
                        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand-dark focus:outline-none"
                      />
                    ) : (
                      <input
                        type={field.type}
                        value={drawerValues[field.key] ?? ''}
                        onChange={(e) =>
                          setDrawerValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={
                          hasExistingSecret
                            ? 'Leave blank to keep existing encrypted secret'
                            : field.placeholder
                        }
                        className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-dark focus:outline-none"
                      />
                    )}
                  </div>
                );
              })}

              {/* Audit history */}
              {drawerAuditLogs.length > 0 && (
                <div className="border-t border-line pt-4">
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-ink-muted uppercase">
                    <RiHistoryLine className="h-3.5 w-3.5" />
                    Recent Configuration Audit
                  </h3>
                  <div className="space-y-2">
                    {drawerAuditLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-[#F0F0F0] bg-surface px-3 py-2 text-xs text-ink-muted"
                      >
                        <div className="flex items-center justify-between font-semibold text-ink">
                          <span>{log.action}</span>
                          <span className="font-normal text-ink-muted">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {log.metadata?.result && (
                          <p className="mt-0.5 text-[11px]">
                            Result: {log.metadata.result} {log.metadata.message || log.metadata.error || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="flex flex-col gap-2 border-t border-line bg-surface px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDrawerProvider(null)}
                className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink-muted hover:bg-[#F5F5F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={drawerSaving}
                onClick={() => void handleSave(false)}
                className="cursor-pointer rounded-xl border border-brand-dark bg-white px-4 py-2.5 text-sm font-semibold text-brand-dark hover:bg-mint disabled:opacity-50"
              >
                {drawerSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                disabled={drawerSaving}
                onClick={() => void handleSave(true)}
                className="cursor-pointer rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
              >
                {drawerSaving ? 'Testing...' : 'Save & Test Connection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
