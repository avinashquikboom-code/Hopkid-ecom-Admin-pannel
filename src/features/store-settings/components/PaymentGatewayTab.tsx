import React from 'react';

interface PaymentGatewayTabProps {
  handleSaveGateway: (e: React.FormEvent<Element>) => Promise<void>;
  activeGateway: any;
  gwForm: {
    gatewayCode: string;
    isEnabled: boolean;
    mode: 'test' | 'live';
    publicKey: string;
    secretKey: string;
    webhookSecret: string;
  };
  setGwForm: React.Dispatch<
    React.SetStateAction<{
      gatewayCode: string;
      isEnabled: boolean;
      mode: 'test' | 'live';
      publicKey: string;
      secretKey: string;
      webhookSecret: string;
    }>
  >;
  canManage: boolean;
  testing: boolean;
  handleTestGateway: () => Promise<void>;
  saving: boolean;
}

export const PaymentGatewayTab: React.FC<PaymentGatewayTabProps> = ({
  handleSaveGateway,
  activeGateway,
  gwForm,
  setGwForm,
  canManage,
  testing,
  handleTestGateway,
  saving,
}) => (
  <form
    onSubmit={handleSaveGateway}
    className="w-full min-w-0 rounded-2xl border border-line bg-white p-4 sm:p-5 shadow-2xs space-y-5"
  >
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="font-brand text-base sm:text-lg font-bold text-ink">
          {activeGateway?.name || 'Razorpay'} Gateway Configuration
        </h2>
        <p className="text-xs text-ink-muted">
          Secrets are encrypted at rest (AES-256-GCM) and never returned in API responses.
        </p>
      </div>
      <span className="self-start sm:self-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
        Status: {activeGateway?.status || 'NOT_CONFIGURED'}
      </span>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Environment Mode</label>
        <select
          value={gwForm.mode}
          onChange={(e) => setGwForm((p) => ({ ...p, mode: e.target.value as 'test' | 'live' }))}
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        >
          <option value="test">Test / Sandbox</option>
          <option value="live">Live Production</option>
        </select>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-2">
        <span className="text-xs font-bold text-ink">Enable Gateway</span>
        <button
          type="button"
          role="switch"
          aria-checked={gwForm.isEnabled}
          onClick={() => setGwForm((p) => ({ ...p, isEnabled: !p.isEnabled }))}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
            gwForm.isEnabled ? 'bg-brand' : 'bg-slate-300'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
              gwForm.isEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-ink">Public Key / Key ID</label>
        <input
          type="text"
          value={gwForm.publicKey}
          onChange={(e) => setGwForm((p) => ({ ...p, publicKey: e.target.value }))}
          placeholder="rzp_test_xxxxxxxx"
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="text-xs font-semibold text-ink">Secret Key</label>
          {activeGateway?.hasSecretKey && (
            <span className="text-[11px] font-medium text-emerald-700">
              Saved ({activeGateway.secretKeyMask})
            </span>
          )}
        </div>
        <input
          type="password"
          value={gwForm.secretKey}
          onChange={(e) => setGwForm((p) => ({ ...p, secretKey: e.target.value }))}
          placeholder={
            activeGateway?.hasSecretKey ? 'Leave blank to keep saved secret' : 'Enter Secret Key'
          }
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>

      <div className="sm:col-span-2">
        <div className="mb-1 flex items-center justify-between">
          <label className="text-xs font-semibold text-ink">Webhook Secret</label>
          {activeGateway?.hasWebhookSecret && (
            <span className="text-[11px] font-medium text-emerald-700">
              Saved ({activeGateway.webhookSecretMask})
            </span>
          )}
        </div>
        <input
          type="password"
          value={gwForm.webhookSecret}
          onChange={(e) => setGwForm((p) => ({ ...p, webhookSecret: e.target.value }))}
          placeholder={
            activeGateway?.hasWebhookSecret
              ? 'Leave blank to keep saved secret'
              : 'Enter Webhook Secret'
          }
          className="w-full rounded-xl border border-line px-3 py-2 text-sm"
        />
      </div>
    </div>

    <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap sm:justify-end gap-2 border-t border-[#F1F5F9] pt-4">
      <button
        type="button"
        disabled={!canManage || testing}
        onClick={() => void handleTestGateway()}
        className="w-full sm:w-auto cursor-pointer rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-50"
      >
        {testing ? 'Testing...' : 'Test Gateway Configuration'}
      </button>
      <button
        type="submit"
        disabled={!canManage || saving}
        className="w-full sm:w-auto cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Payment Settings'}
      </button>
    </div>
  </form>
);
