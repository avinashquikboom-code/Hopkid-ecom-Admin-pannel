import React, { useEffect, useState } from 'react';
import { RiCloseLine, RiFileCopyLine, RiPlugLine, RiShieldCheckLine } from '@remixicon/react';
import { integrationsApi } from '@/features/integrations/api/integrations.api';

export interface SharedGstinConfig {
  provider?: string;
  category?: string;
  apiBaseUrl: string;
  timeoutMs?: number;
  enabled: boolean;
  hasApiKey: boolean;
  apiKeyMasked: string | null;
  source?: string;
  connectionStatus: string;
  lastSuccessAt: string | null;
  lastErrorAt?: string | null;
  lastError?: string | null;
  successCount?: number;
  failureCount?: number;
}

interface GstinApiDrawerProps {
  open: boolean;
  onClose: () => void;
  config: SharedGstinConfig | null;
  onSave: (payload: { apiBaseUrl: string; apiKey?: string; enabled: boolean }) => Promise<void>;
  onTest: () => Promise<{ ok: boolean; message: string }>;
}

export const GstinApiDrawer: React.FC<GstinApiDrawerProps> = ({
  open,
  onClose,
  config,
  onSave,
  onTest,
}) => {
  const [apiBaseUrl, setApiBaseUrl] = useState('https://www.gstinapi.in');
  const [apiKey, setApiKey] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [copyBusy, setCopyBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setApiBaseUrl(config?.apiBaseUrl || 'https://www.gstinapi.in');
    setApiKey('');
    setEnabled(config?.enabled ?? true);
    setError(null);
    setSuccess(null);
    setTestResult(null);
  }, [open, config]);

  if (!open) return null;

  const copyValue = async (value: string, label: string) => {
    const text = String(value || '').trim();
    if (!text) {
      setError(`${label} is empty.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setError(null);
      setSuccess('Copied successfully');
      setTimeout(() => setSuccess((cur) => (cur === 'Copied successfully' ? null : cur)), 2500);
    } catch {
      setError(`Failed to copy ${label}.`);
    }
  };

  const copyApiKey = async () => {
    if (apiKey.trim()) {
      await copyValue(apiKey, 'API Key');
      return;
    }
    if (!config?.hasApiKey) {
      setError('No API Key is configured.');
      return;
    }
    setCopyBusy(true);
    try {
      const res = await integrationsApi.revealGstin();
      const key = res.data?.apiKey || '';
      if (!key) throw new Error('API Key unavailable.');
      await navigator.clipboard.writeText(key);
      setError(null);
      setSuccess('Copied successfully');
      setTimeout(() => setSuccess((cur) => (cur === 'Copied successfully' ? null : cur)), 2500);
    } catch (err: any) {
      setError(err?.message || 'Failed to copy API Key.');
    } finally {
      setCopyBusy(false);
    }
  };

  const renderCopyBtn = (label: string, onClick: () => void, disabled?: boolean) => (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={`Copy ${label}`}
      aria-label={`Copy ${label}`}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D1D5DB] bg-white text-[#6B7280] transition hover:border-[#3C9F89] hover:text-[#3C9F89] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
    >
      <RiFileCopyLine className="h-4 w-4" />
    </button>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: { apiBaseUrl: string; apiKey?: string; enabled: boolean } = {
        apiBaseUrl: apiBaseUrl.trim() || 'https://www.gstinapi.in',
        enabled,
      };
      if (apiKey.trim()) payload.apiKey = apiKey.trim();
      await onSave(payload);
      setApiKey('');
      setSuccess('GSTINAPI.in configuration saved securely.');
    } catch (err: any) {
      setError(err?.message || 'Failed to save GSTINAPI.in configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (testing || saving) return;
    setTesting(true);
    setTestResult(null);
    try {
      setTestResult(await onTest());
    } catch (err: any) {
      setTestResult({ ok: false, message: err?.message || 'Connection test failed.' });
    } finally {
      setTesting(false);
    }
  };

  const categoryVal = config?.category || 'GST Verification';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Configure GSTINAPI.in"
      onClick={() => !saving && !testing && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[100dvh] w-full flex-col bg-white shadow-2xl sm:w-[540px] sm:max-w-[90vw]"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-[#1F2937]">Configure GSTINAPI.in</h2>
            <p className="text-xs text-[#6B7280]">
              Shared encrypted API key used by both CRM Admin and Ecommerce Admin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 text-xs">
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-semibold text-rose-700">{error}</div>}
          {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-semibold text-emerald-700">{success}</div>}
          {testResult && (
            <div className={`rounded-xl border px-3.5 py-2.5 font-semibold ${testResult.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
              {testResult.message}
            </div>
          )}

          <div>
            <label className="mb-1 block font-bold text-[#374151]">Category</label>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={categoryVal}
                className="h-10 min-w-0 flex-1 rounded-xl border border-[#D1D5DB] bg-[#F8FAFC] px-3.5 font-semibold text-[#4B5563]"
              />
              {renderCopyBtn('Category', () => void copyValue(categoryVal, 'Category'))}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-bold text-[#374151]">API Base URL</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={apiBaseUrl}
                onChange={(e) => setApiBaseUrl(e.target.value)}
                className="h-10 min-w-0 flex-1 rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 font-semibold text-[#1F2937] focus:border-[#3C9F89] focus:bg-white focus:outline-none"
              />
              {renderCopyBtn('API Base URL', () => void copyValue(apiBaseUrl, 'API Base URL'), !apiBaseUrl.trim())}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="font-bold text-[#374151]">API Key</label>
              {config?.hasApiKey && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#EBF7F4] px-2 py-0.5 text-[10px] font-bold text-[#3C9F89]">
                  <RiShieldCheckLine className="h-3 w-3" />
                  Saved ({config.apiKeyMasked})
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                autoComplete="new-password"
                placeholder={config?.hasApiKey ? 'Leave blank to keep saved secret' : 'Enter GSTINAPI.in API key'}
                className="h-10 min-w-0 flex-1 rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 font-semibold text-[#1F2937] focus:border-[#3C9F89] focus:bg-white focus:outline-none"
              />
              {renderCopyBtn('API Key', () => void copyApiKey(), copyBusy || (!apiKey.trim() && !config?.hasApiKey))}
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 cursor-pointer">
            <span className="font-bold text-[#1F2937]">Enable Integration</span>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-4 w-4 rounded accent-[#3C9F89]"
            />
          </label>

          <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
            <div>
              <p className="font-bold text-[#1F2937]">Verify Connection</p>
              <p className="text-[11px] text-[#6B7280]">Tests the saved API key with a sample GSTIN lookup.</p>
            </div>
            <button
              type="button"
              disabled={testing || saving || !config?.hasApiKey}
              onClick={() => void handleTest()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#3C9F89] bg-white px-3.5 font-bold text-[#3C9F89] hover:bg-[#EBF7F4] disabled:opacity-50 cursor-pointer"
            >
              <RiPlugLine className="h-4 w-4" />
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
          <button
            type="button"
            disabled={saving || testing}
            onClick={onClose}
            className="h-9 rounded-xl border border-[#D1D5DB] bg-white px-4 text-xs font-bold text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || testing}
            className="h-9 rounded-xl bg-[#3C9F89] px-5 text-xs font-extrabold text-white hover:bg-[#278B77] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
};
