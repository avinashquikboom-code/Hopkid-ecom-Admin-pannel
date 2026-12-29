import React, { useEffect, useState } from 'react';
import {
  RiBankCardLine,
  RiCheckLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiFileCopyLine,
  RiRefreshLine,
  RiSaveLine,
  RiShieldCheckLine,
} from '@remixicon/react';

export interface SharedRazorpayConfig {
  provider: string;
  category: string;
  environment: 'test' | 'live';
  enabled: boolean;
  activeKeyId: string;
  activeHasKeySecret: boolean;
  testKeyId: string;
  hasTestKeySecret: boolean;
  testKeySecretMasked: string | null;
  liveKeyId: string;
  hasLiveKeySecret: boolean;
  liveKeySecretMasked: string | null;
  connectionStatus: 'CONNECTED' | 'DISABLED' | 'CONFIGURATION_MISSING' | 'AUTH_FAILED';
  lastTestAt: string | null;
  lastTestEnv: 'test' | 'live' | null;
  lastSuccessAt: string | null;
  lastErrorAt: string | null;
  lastError: string | null;
  successCount: number;
  failureCount: number;
}

interface RazorpayDrawerProps {
  open: boolean;
  onClose: () => void;
  config: SharedRazorpayConfig | null;
  onSave: (payload: Record<string, any>) => Promise<void>;
  onTest: (environment: 'test' | 'live') => Promise<{ ok: boolean; message: string }>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

const statusMeta: Record<
  SharedRazorpayConfig['connectionStatus'],
  { label: string; badgeClass: string }
> = {
  CONNECTED: { label: 'Connected', badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  DISABLED: { label: 'Disabled', badgeClass: 'border-slate-200 bg-slate-100 text-slate-700' },
  CONFIGURATION_MISSING: { label: 'Configuration Missing', badgeClass: 'border-amber-200 bg-amber-50 text-amber-800' },
  AUTH_FAILED: { label: 'Authentication Failed', badgeClass: 'border-rose-200 bg-rose-50 text-rose-700' },
};

export const RazorpayDrawer: React.FC<RazorpayDrawerProps> = ({
  open,
  onClose,
  config,
  onSave,
  onTest,
  onToast,
}) => {
  const [environment, setEnvironment] = useState<'test' | 'live'>('test');
  const [enabled, setEnabled] = useState(false);
  const [testKeyId, setTestKeyId] = useState('');
  const [testKeySecret, setTestKeySecret] = useState('');
  const [liveKeyId, setLiveKeyId] = useState('');
  const [liveKeySecret, setLiveKeySecret] = useState('');

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setEnvironment(config?.environment || 'test');
    setEnabled(Boolean(config?.enabled));
    setTestKeyId(config?.testKeyId || '');
    setTestKeySecret('');
    setLiveKeyId(config?.liveKeyId || '');
    setLiveKeySecret('');
    setError(null);
    setTestResult(null);
  }, [open, config]);

  if (!open) return null;

  const badge = config ? statusMeta[config.connectionStatus] : statusMeta.CONFIGURATION_MISSING;
  const isLive = environment === 'live';
  const currentKeyId = isLive ? liveKeyId : testKeyId;
  const setCurrentKeyId = isLive ? setLiveKeyId : setTestKeyId;
  const currentKeySecret = isLive ? liveKeySecret : testKeySecret;
  const setCurrentKeySecret = isLive ? setLiveKeySecret : setTestKeySecret;
  const hasSavedSecret = isLive ? Boolean(config?.hasLiveKeySecret) : Boolean(config?.hasTestKeySecret);
  const maskedSecret = isLive ? config?.liveKeySecretMasked : config?.testKeySecretMasked;

  const copyValue = async (value: string, label: string) => {
    const text = value.trim();
    if (!text) {
      onToast('error', `${label} is empty.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      onToast('success', 'Copied successfully');
    } catch {
      onToast('error', `Failed to copy ${label}.`);
    }
  };

  const handleSelectEnv = (nextEnv: 'test' | 'live') => {
    if (nextEnv === environment) return;
    if (nextEnv === 'live') {
      const ok = window.confirm(
        'Switch to LIVE MODE?\n\nLive Mode uses production Razorpay credentials and processes real customer payments. Ensure your Live Key ID and Key Secret are properly configured.'
      );
      if (!ok) return;
    }
    setEnvironment(nextEnv);
    setError(null);
    setTestResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);
    setTestResult(null);

    const activeKeyId = currentKeyId.trim();
    if (environment === 'test' && activeKeyId && !activeKeyId.startsWith('rzp_test_')) {
      setError('Razorpay Test Key ID must start with "rzp_test_".');
      return;
    }
    if (environment === 'live' && activeKeyId && !activeKeyId.startsWith('rzp_live_')) {
      setError('Razorpay Live Key ID must start with "rzp_live_".');
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, any> = {
        environment,
        enabled,
        testKeyId: testKeyId.trim(),
        liveKeyId: liveKeyId.trim(),
      };
      if (testKeySecret.trim()) payload.testKeySecret = testKeySecret.trim();
      if (liveKeySecret.trim()) payload.liveKeySecret = liveKeySecret.trim();

      await onSave(payload);
      setTestKeySecret('');
      setLiveKeySecret('');
    } catch (err: any) {
      setError(err?.message || 'Failed to save Razorpay configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (testing) return;
    setError(null);
    setTestResult(null);
    setTesting(true);
    try {
      const res = await onTest(environment);
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Configure Razorpay"
        className="relative z-10 flex h-full w-full max-w-[540px] flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF6F2] text-[#057A70]">
              <RiBankCardLine className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-ink">Razorpay</h2>
                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.badgeClass}`}>
                  {badge.label}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold tracking-wide ${
                    config?.environment === 'live'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {config?.environment === 'live' ? 'LIVE MODE' : 'TEST MODE'}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">
                Payment Gateway Configuration (Shared with CRM Admin)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Razorpay configuration"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition hover:bg-surface hover:text-ink"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <p className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
            Shared single source of truth with Hopkid CRM Admin. Secrets are encrypted at rest and never exposed. Leave a secret field blank to keep the existing saved credential.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              <RiErrorWarningLine className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="min-w-0 break-words">{error}</span>
            </div>
          )}

          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                testResult.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {testResult.ok ? (
                <RiCheckLine className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <RiErrorWarningLine className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span className="min-w-0 break-words">{testResult.message}</span>
            </div>
          )}

          {/* Environment Selection */}
          <div>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-ink-muted">
              Environment Selection
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectEnv('test')}
                className={`flex cursor-pointer flex-col items-start rounded-xl border px-3.5 py-3 text-left transition ${
                  environment === 'test'
                    ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-300/30'
                    : 'border-line bg-white hover:bg-surface'
                }`}
              >
                <span className="text-xs font-extrabold text-ink">Test Mode</span>
                <span className="mt-0.5 text-[11px] font-medium text-ink-muted">
                  Sandbox keys (rzp_test_)
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectEnv('live')}
                className={`flex cursor-pointer flex-col items-start rounded-xl border px-3.5 py-3 text-left transition ${
                  environment === 'live'
                    ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-400/30'
                    : 'border-line bg-white hover:bg-surface'
                }`}
              >
                <span className="text-xs font-extrabold text-ink">Live Mode</span>
                <span className="mt-0.5 text-[11px] font-medium text-ink-muted">
                  Production keys (rzp_live_)
                </span>
              </button>
            </div>
            {isLive && (
              <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                <RiShieldCheckLine className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>Live Mode processes real payments and never falls back to Test Mode.</span>
              </div>
            )}
          </div>

          {/* Credentials */}
          <div className="space-y-4 border-t border-line pt-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted">
              {isLive ? 'Live Credentials' : 'Test Credentials'}
            </p>

            <div>
              <label htmlFor="ecom-rzp-key-id" className="mb-1.5 block text-xs font-bold text-ink">
                {isLive ? 'Razorpay Live Key ID' : 'Razorpay Test Key ID'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="ecom-rzp-key-id"
                  type="text"
                  value={currentKeyId}
                  onChange={(e) => setCurrentKeyId(e.target.value)}
                  placeholder={isLive ? 'rzp_live_xxxxxxxxxxxx' : 'rzp_test_xxxxxxxxxxxx'}
                  autoComplete="off"
                  className="h-10 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink outline-none focus:border-[#3C9F89] focus:ring-2 focus:ring-[#3C9F89]/15"
                />
                <button
                  type="button"
                  onClick={() => void copyValue(currentKeyId, isLive ? 'Live Key ID' : 'Test Key ID')}
                  title={`Copy ${isLive ? 'Live' : 'Test'} Key ID`}
                  aria-label={`Copy ${isLive ? 'Live' : 'Test'} Key ID`}
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-ink-muted transition hover:border-[#3C9F89] hover:text-[#3C9F89]"
                >
                  <RiFileCopyLine className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="ecom-rzp-key-secret" className="mb-1.5 block text-xs font-bold text-ink">
                {isLive ? 'Razorpay Live Key Secret' : 'Razorpay Test Key Secret'}
              </label>
              <input
                id="ecom-rzp-key-secret"
                type="password"
                value={currentKeySecret}
                onChange={(e) => setCurrentKeySecret(e.target.value)}
                placeholder={
                  hasSavedSecret
                    ? `Saved (${maskedSecret || '••••'}) — leave blank to keep`
                    : `Enter ${isLive ? 'Live' : 'Test'} Key Secret`
                }
                autoComplete="new-password"
                className="h-10 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink outline-none focus:border-[#3C9F89] focus:ring-2 focus:ring-[#3C9F89]/15"
              />
              {hasSavedSecret && (
                <p className="mt-1 text-[11px] font-medium text-ink-muted">
                  Encrypted secret is stored ({maskedSecret || '••••'}). Leave blank to retain the existing secret.
                </p>
              )}
            </div>

            <label className="inline-flex cursor-pointer select-none items-center gap-2.5 pt-1">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-line accent-[#3C9F89]"
              />
              <span className="text-xs font-bold text-ink">Enable Integration</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface px-5 py-3.5 sm:px-6">
          <button
            type="button"
            disabled={testing || saving}
            onClick={() => void handleTest()}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#3C9F89] bg-white px-3.5 text-xs font-bold text-[#057A70] transition hover:bg-[#EAF6F2] disabled:opacity-60"
          >
            <RiRefreshLine className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
            {testing ? 'Testing...' : 'Test Connection'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving || testing}
              onClick={onClose}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-white px-4 text-xs font-bold text-ink-muted transition hover:bg-surface disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || testing}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#3C9F89] px-4 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#278B77] disabled:opacity-60"
            >
              {saving ? <RiRefreshLine className="h-4 w-4 animate-spin" /> : <RiSaveLine className="h-4 w-4" />}
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
