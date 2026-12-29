import React, { useState } from 'react';
import { RiCloseLine, RiFileCopyLine, RiShieldCheckLine, RiHistoryLine } from '@remixicon/react';
import { integrationsApi } from '@/features/integrations/api/integrations.api';
import { type IntegrationItem } from '../lib/integrations';

interface IntegrationDrawerProps {
  drawerProvider: IntegrationItem;
  setDrawerProvider: React.Dispatch<React.SetStateAction<IntegrationItem | null>>;
  drawerEnabled: boolean;
  setDrawerEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setDrawerEnvironment: React.Dispatch<React.SetStateAction<'test' | 'live'>>;
  drawerEnvironment: 'test' | 'live';
  drawerValues: Record<string, any>;
  setDrawerValues: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  drawerAuditLogs: any[];
  drawerSaving: boolean;
  handleSave: (andTest?: boolean) => Promise<void>;
  showToast?: (type: 'success' | 'error', text: string) => void;
}

export const IntegrationDrawer: React.FC<IntegrationDrawerProps> = ({
  drawerProvider,
  setDrawerProvider,
  drawerEnabled,
  setDrawerEnabled,
  setDrawerEnvironment,
  drawerEnvironment,
  drawerValues,
  setDrawerValues,
  drawerAuditLogs,
  drawerSaving,
  handleSave,
  showToast,
}) => {
  const [copyBusyKey, setCopyBusyKey] = useState<string | null>(null);

  const notify = (type: 'success' | 'error', text: string) => {
    if (showToast) showToast(type, text);
  };

  const copyField = async (key: string, label: string, isSecret: boolean, hasExistingSecret: boolean) => {
    const typed = String(drawerValues[key] ?? '').trim();
    if (typed) {
      try {
        await navigator.clipboard.writeText(typed);
        notify('success', 'Copied successfully');
      } catch {
        notify('error', `Failed to copy ${label}.`);
      }
      return;
    }
    if (!isSecret || !hasExistingSecret) {
      notify('error', `${label} is empty.`);
      return;
    }
    setCopyBusyKey(key);
    try {
      const res = await integrationsApi.revealSecret(drawerProvider.provider, key);
      const value = res.data?.value || '';
      if (!value) throw new Error(`${label} unavailable.`);
      await navigator.clipboard.writeText(value);
      notify('success', 'Copied successfully');
    } catch (err: any) {
      notify('error', err?.message || `Failed to copy ${label}.`);
    } finally {
      setCopyBusyKey(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg">
        {/* Sticky Header */}
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-brand text-xl font-bold text-ink">
              Configure {drawerProvider.displayName}
            </h2>
            <p className="text-xs text-ink-muted">
              {drawerProvider.fields.some((field) => field.secret)
                ? 'Secrets are AES-256-GCM encrypted and never returned to the browser.'
                : drawerProvider.description}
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

          {drawerProvider.help && drawerProvider.help.length > 0 && (
            <div className="rounded-xl border border-line bg-surface p-3.5">
              <p className="text-xs font-semibold text-ink">How to set it up</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-ink-muted">
                {drawerProvider.help.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {drawerProvider.supportsEnvironment && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">Environment Mode</label>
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
            const hasExistingSecret = Boolean(field.secret && drawerProvider.hasSecrets?.[field.key]);
            const mask = drawerProvider.secretMasks?.[field.key];
            const canCopy = Boolean(String(drawerValues[field.key] ?? '').trim()) || hasExistingSecret;

            return (
              <div key={field.key}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-ink">
                    {field.label}
                    {field.required && !hasExistingSecret && (
                      <span className="ml-1 text-rose-500">*</span>
                    )}
                  </label>
                  <div className="flex items-center gap-1.5">
                    {hasExistingSecret && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <RiShieldCheckLine className="h-3 w-3" />
                        Saved ({mask})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  {field.type === 'select' ? (
                    <select
                      value={drawerValues[field.key] ?? ''}
                      onChange={(e) =>
                        setDrawerValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-dark focus:outline-none"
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
                      className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand-dark focus:outline-none"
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
                      className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-dark focus:outline-none"
                    />
                  )}
                  <button
                    type="button"
                    disabled={!canCopy || copyBusyKey === field.key}
                    onClick={() => void copyField(field.key, field.label, field.secret, hasExistingSecret)}
                    title={`Copy ${field.label}`}
                    aria-label={`Copy ${field.label}`}
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RiFileCopyLine className="h-4 w-4" />
                  </button>
                </div>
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
                        Result: {log.metadata.result}{' '}
                        {log.metadata.message || log.metadata.error || ''}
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
  );
};
