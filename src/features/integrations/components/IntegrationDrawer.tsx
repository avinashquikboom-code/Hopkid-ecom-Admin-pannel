import React from 'react';
import { RiCloseLine, RiShieldCheckLine, RiHistoryLine } from '@remixicon/react';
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
}) => (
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
