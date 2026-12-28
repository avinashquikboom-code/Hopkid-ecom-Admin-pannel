import React, { useState } from 'react';
import { RiFileCopyLine, RiPlugLine, RiRefreshLine, RiSettings3Line } from '@remixicon/react';
import { integrationsApi } from '@/features/integrations/api/integrations.api';
import { type IntegrationItem, CATEGORY_ICONS, STATUS_BADGE } from '../lib/integrations';

interface IntegrationGridProps {
  loading: boolean;
  filteredItems: IntegrationItem[];
  testingProvider: string | null;
  togglingProvider: string | null;
  categories: { id: string; label: string }[];
  openDrawer: (item: IntegrationItem) => Promise<void>;
  canManage: boolean;
  handleTest: (item: IntegrationItem) => Promise<void>;
  handleToggleStatus: (item: IntegrationItem) => Promise<void>;
  showToast: (type: 'success' | 'error', text: string) => void;
}

const CopyBtn: React.FC<{
  label: string;
  disabled?: boolean;
  onClick: () => void;
}> = ({ label, disabled, onClick }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    title={`Copy ${label}`}
    aria-label={`Copy ${label}`}
    className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:cursor-not-allowed disabled:opacity-50"
  >
    <RiFileCopyLine className="h-3 w-3" />
  </button>
);

export const IntegrationGrid: React.FC<IntegrationGridProps> = ({
  loading,
  filteredItems,
  testingProvider,
  togglingProvider,
  categories,
  openDrawer,
  canManage,
  handleTest,
  handleToggleStatus,
  showToast,
}) => {
  const [copyBusyKey, setCopyBusyKey] = useState<string | null>(null);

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

  const copySecret = async (provider: string, field: string, label: string) => {
    const busyId = `${provider}:${field}`;
    setCopyBusyKey(busyId);
    try {
      const res = await integrationsApi.revealSecret(provider, field);
      const value = res.data?.value || '';
      if (!value) throw new Error(`${label} unavailable.`);
      await navigator.clipboard.writeText(value);
      showToast('success', 'Copied successfully');
    } catch (err: any) {
      showToast('error', err?.message || `Failed to copy ${label}.`);
    } finally {
      setCopyBusyKey(null);
    }
  };

  return (
    <>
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
          <p className="mt-3 font-brand text-lg font-semibold text-ink">No matching integrations</p>
          <p className="mt-1 text-sm text-ink-muted">
            Try clearing your category filter or search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const Icon = CATEGORY_ICONS[item.category] || RiPlugLine;
            const badge = STATUS_BADGE[item.status] || STATUS_BADGE.NOT_CONFIGURED;
            const isTesting = testingProvider === item.provider;
            const isToggling = togglingProvider === item.provider;

            const publicFields = item.fields.filter(
              (f) => !f.secret && item.publicConfig?.[f.key] != null && String(item.publicConfig[f.key]).trim() !== '',
            );
            const secretFields = item.fields.filter(
              (f) => f.secret && (item.hasSecrets?.[f.key] || item.secretMasks?.[f.key]),
            );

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

                  {(publicFields.length > 0 || secretFields.length > 0) && (
                    <div className="mt-3 space-y-1.5 rounded-xl border border-line bg-surface p-2.5 text-[11px]">
                      {publicFields.map((f) => {
                        const val = String(item.publicConfig[f.key]);
                        return (
                          <div key={f.key} className="flex items-center justify-between gap-2">
                            <span className="shrink-0 text-ink-muted">{f.label}</span>
                            <div className="flex min-w-0 items-center gap-1">
                              <span className="truncate font-mono font-semibold text-ink" title={val}>
                                {val}
                              </span>
                              <CopyBtn label={f.label} onClick={() => void copyText(val, f.label)} />
                            </div>
                          </div>
                        );
                      })}
                      {secretFields.map((f) => {
                        const masked = item.secretMasks?.[f.key] || '••••••••';
                        const busyId = `${item.provider}:${f.key}`;
                        return (
                          <div key={f.key} className="flex items-center justify-between gap-2">
                            <span className="shrink-0 text-ink-muted">{f.label}</span>
                            <div className="flex min-w-0 items-center gap-1">
                              <span className="truncate font-mono font-semibold text-ink">{masked}</span>
                              {canManage && item.hasSecrets?.[f.key] && (
                                <CopyBtn
                                  label={f.label}
                                  disabled={copyBusyKey === busyId}
                                  onClick={() => void copySecret(item.provider, f.key, f.label)}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    {item.supportsEnvironment && item.status !== 'NOT_CONFIGURED' && (
                      <span>
                        Mode: <strong className="uppercase text-ink">{item.environment}</strong>
                      </span>
                    )}
                    <span>
                      Last check:{' '}
                      {item.lastCheckedAt ? new Date(item.lastCheckedAt).toLocaleString() : 'Never'}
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
    </>
  );
};
