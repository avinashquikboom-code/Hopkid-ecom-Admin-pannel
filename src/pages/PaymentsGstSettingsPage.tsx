import React, { useEffect, useState } from 'react';
import {
  RiBankCardLine,
  RiShieldCheckLine,
  RiFileTextLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiCloseLine,
  RiRefreshLine,
} from '@remixicon/react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { useAdminAuth } from '../context/AuthContext';

type Tab = 'methods' | 'gateway' | 'gst';

export const PaymentsGstSettingsPage: React.FC = () => {
  const { hasPermission } = useAdminAuth();
  const canManage = hasPermission('store_settings.manage');

  const [tab, setTab] = useState<Tab>('methods');
  const [methods, setMethods] = useState<any[]>([]);
  const [gateways, setGateways] = useState<any[]>([]);
  const [gstInitial, setGstInitial] = useState<any | null>(null);
  const [gstForm, setGstForm] = useState<Record<string, any>>({});
  const [stateCodes, setStateCodes] = useState<{ code: string; name: string }[]>([]);

  const [gwForm, setGwForm] = useState({
    gatewayCode: 'razorpay',
    isEnabled: false,
    mode: 'test' as 'test' | 'live',
    publicKey: '',
    secretKey: '',
    webhookSecret: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [payRes, gstRes] = await Promise.all([
        ecommerceAdminApi.getPaymentSettings(),
        ecommerceAdminApi.getGstSettings(),
      ]);
      setMethods(payRes.data.methods || []);
      const gws = payRes.data.gateways || [];
      setGateways(gws);
      if (gws[0]) {
        setGwForm({
          gatewayCode: gws[0].code,
          isEnabled: Boolean(gws[0].isEnabled),
          mode: gws[0].mode || 'test',
          publicKey: gws[0].publicKey || '',
          secretKey: '',
          webhookSecret: '',
        });
      }
      const { stateCodes: codes, ...gstOnly } = gstRes.data || {};
      setStateCodes(codes || []);
      setGstInitial(gstOnly);
      setGstForm(gstOnly);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load payment & GST settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleToggleMethod = async (m: any) => {
    if (!canManage) return;
    try {
      const res = await ecommerceAdminApi.updatePaymentMethod(m.id, {
        isEnabled: !m.isEnabled,
      });
      setMethods((prev) => prev.map((it) => (it.id === m.id ? res.data : it)));
      showToast('success', `${m.displayName} ${res.data.isEnabled ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update payment method');
    }
  };

  const handleSaveMethodRow = async (m: any) => {
    if (!canManage) return;
    try {
      const res = await ecommerceAdminApi.updatePaymentMethod(m.id, {
        displayName: m.displayName,
        description: m.description || '',
        displayOrder: Number(m.displayOrder || 0),
        minOrderAmount: m.minOrderAmount !== '' && m.minOrderAmount !== null ? Number(m.minOrderAmount) : null,
        maxOrderAmount: m.maxOrderAmount !== '' && m.maxOrderAmount !== null ? Number(m.maxOrderAmount) : null,
      });
      setMethods((prev) => prev.map((it) => (it.id === m.id ? res.data : it)));
      showToast('success', `Saved ${res.data.displayName}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save payment method');
    }
  };

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    try {
      const res = await ecommerceAdminApi.updatePaymentGateway(gwForm);
      setGateways((prev) => prev.map((g) => (g.code === res.data.code ? res.data : g)));
      setGwForm((prev) => ({ ...prev, secretKey: '', webhookSecret: '' }));
      showToast('success', 'Payment gateway settings saved securely.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save gateway settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTestGateway = async () => {
    const activeGw = gateways[0];
    if (!activeGw) return;
    setTesting(true);
    try {
      const res = await ecommerceAdminApi.testPaymentGateway(activeGw.id);
      setGateways((prev) => prev.map((g) => (g.id === res.data.gateway.id ? res.data.gateway : g)));
      showToast(res.data.ok ? 'success' : 'error', res.data.message);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gateway test failed');
    } finally {
      setTesting(false);
    }
  };

  const handleSaveGst = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    try {
      const payload = {
        enableGst: Boolean(gstForm.enableGst),
        gstin: gstForm.gstin || '',
        legalName: gstForm.legalName,
        businessAddress: gstForm.businessAddress || '',
        stateCode: gstForm.stateCode || '27',
        taxCalculationMode: gstForm.taxCalculationMode || 'DESTINATION_BASED',
        pricingMode: gstForm.pricingMode || 'TAX_EXCLUSIVE',
        invoicePrefix: gstForm.invoicePrefix || 'HK-INV',
        nextInvoiceNumber: Number(gstForm.nextInvoiceNumber || 1001),
        showGstin: Boolean(gstForm.showGstin),
        showHsnSac: Boolean(gstForm.showHsnSac),
        showTaxBreakdown: Boolean(gstForm.showTaxBreakdown),
        invoiceFooter: gstForm.invoiceFooter || '',
        termsAndConditions: gstForm.termsAndConditions || '',
      };
      const res = await ecommerceAdminApi.updateGstSettings(payload);
      const { stateCodes: _codes, ...clean } = res.data;
      setGstInitial(clean);
      setGstForm(clean);
      showToast('success', 'GST & Invoice settings saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save GST settings');
    } finally {
      setSaving(false);
    }
  };

  const activeGateway = gateways[0];

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-line bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Payments &amp; GST
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Manage payment methods, gateway configuration and GST invoicing rules.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-surface"
        >
          <RiRefreshLine className="h-4 w-4" />
          Refresh
        </button>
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'methods' as const, label: 'Payment Methods', icon: RiBankCardLine },
          { id: 'gateway' as const, label: 'Payment Gateway', icon: RiShieldCheckLine },
          { id: 'gst' as const, label: 'GST & Invoice Settings', icon: RiFileTextLine },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-brand text-white'
                  : 'border border-line bg-white text-ink-muted hover:bg-surface'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Payment Methods */}
      {tab === 'methods' && (
        <div className="space-y-3">
          {methods.map((m) => (
            <div key={m.id} className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-brand text-base font-bold text-ink">
                      {m.displayName}
                    </h3>
                    <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                      {m.code}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        m.isEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {m.isEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">{m.description}</p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={m.isEnabled}
                  disabled={!canManage}
                  onClick={() => void handleToggleMethod(m)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    m.isEnabled ? 'bg-brand' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                      m.isEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-ink-muted">Display Name</label>
                  <input
                    type="text"
                    value={m.displayName}
                    onChange={(e) =>
                      setMethods((prev) =>
                        prev.map((it) => (it.id === m.id ? { ...it, displayName: e.target.value } : it))
                      )
                    }
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-ink-muted">Display Order</label>
                  <input
                    type="number"
                    value={m.displayOrder}
                    onChange={(e) =>
                      setMethods((prev) =>
                        prev.map((it) => (it.id === m.id ? { ...it, displayOrder: e.target.value } : it))
                      )
                    }
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-ink-muted">Min Order (₹)</label>
                  <input
                    type="number"
                    value={m.minOrderAmount ?? ''}
                    onChange={(e) =>
                      setMethods((prev) =>
                        prev.map((it) => (it.id === m.id ? { ...it, minOrderAmount: e.target.value } : it))
                      )
                    }
                    placeholder="No limit"
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-ink-muted">Max Order (₹)</label>
                  <input
                    type="number"
                    value={m.maxOrderAmount ?? ''}
                    onChange={(e) =>
                      setMethods((prev) =>
                        prev.map((it) => (it.id === m.id ? { ...it, maxOrderAmount: e.target.value } : it))
                      )
                    }
                    placeholder="No limit"
                    className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={!canManage}
                    onClick={() => void handleSaveMethodRow(m)}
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

      {/* Tab 2: Payment Gateway */}
      {tab === 'gateway' && (
        <form onSubmit={handleSaveGateway} className="rounded-2xl border border-line bg-white p-5 shadow-2xs space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-brand text-lg font-bold text-ink">
                {activeGateway?.name || 'Razorpay'} Gateway Configuration
              </h2>
              <p className="text-xs text-ink-muted">
                Secrets are encrypted at rest (AES-256-GCM) and never returned in API responses.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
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
                placeholder={activeGateway?.hasSecretKey ? 'Leave blank to keep saved secret' : 'Enter Secret Key'}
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
                placeholder={activeGateway?.hasWebhookSecret ? 'Leave blank to keep saved secret' : 'Enter Webhook Secret'}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-[#F1F5F9] pt-4">
            <button
              type="button"
              disabled={!canManage || testing}
              onClick={() => void handleTestGateway()}
              className="cursor-pointer rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-50"
            >
              {testing ? 'Testing...' : 'Test Gateway Configuration'}
            </button>
            <button
              type="submit"
              disabled={!canManage || saving}
              className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Payment Settings'}
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: GST & Invoice Settings */}
      {tab === 'gst' && (
        <form onSubmit={handleSaveGst} className="space-y-6">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-lg font-bold text-ink">
                GST Configuration (CGST / SGST / IGST)
              </h2>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(gstForm.enableGst)}
                onClick={() => setGstForm((p) => ({ ...p, enableGst: !p.enableGst }))}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  gstForm.enableGst ? 'bg-brand' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                    gstForm.enableGst ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">GSTIN</label>
                <input
                  type="text"
                  value={gstForm.gstin || ''}
                  onChange={(e) => setGstForm((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))}
                  className="w-full rounded-xl border border-line px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Business Legal Name</label>
                <input
                  type="text"
                  value={gstForm.legalName || ''}
                  onChange={(e) => setGstForm((p) => ({ ...p, legalName: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Supply Origin State</label>
                <select
                  value={gstForm.stateCode || '27'}
                  onChange={(e) => setGstForm((p) => ({ ...p, stateCode: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                >
                  {stateCodes.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Tax Calculation Mode</label>
                <select
                  value={gstForm.taxCalculationMode || 'DESTINATION_BASED'}
                  onChange={(e) => setGstForm((p) => ({ ...p, taxCalculationMode: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                >
                  <option value="DESTINATION_BASED">Destination-Based (CGST/SGST intra-state, IGST inter-state)</option>
                  <option value="ORIGIN_BASED">Origin-Based</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Pricing Mode</label>
                <select
                  value={gstForm.pricingMode || 'TAX_EXCLUSIVE'}
                  onChange={(e) => setGstForm((p) => ({ ...p, pricingMode: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                >
                  <option value="TAX_EXCLUSIVE">Tax Exclusive (GST added at checkout)</option>
                  <option value="TAX_INCLUSIVE">Tax Inclusive (GST included in selling price)</option>
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-ink">Business Address</label>
                <textarea
                  rows={2}
                  value={gstForm.businessAddress || ''}
                  onChange={(e) => setGstForm((p) => ({ ...p, businessAddress: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs space-y-4">
            <h2 className="font-brand text-lg font-bold text-ink">
              Invoice Numbering &amp; Display Settings
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Invoice Prefix</label>
                <input
                  type="text"
                  value={gstForm.invoicePrefix || 'HK-INV'}
                  onChange={(e) => setGstForm((p) => ({ ...p, invoicePrefix: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Next Invoice Number</label>
                <input
                  type="number"
                  value={gstForm.nextInvoiceNumber || 1001}
                  onChange={(e) => setGstForm((p) => ({ ...p, nextInvoiceNumber: Number(e.target.value) }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { key: 'showGstin', label: 'Show GSTIN on Invoice' },
                { key: 'showHsnSac', label: 'Show HSN / SAC Codes' },
                { key: 'showTaxBreakdown', label: 'Show CGST / SGST / IGST Breakdown' },
              ].map((t) => (
                <label key={t.key} className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#F1F5F9] bg-surface p-3 text-xs font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={Boolean(gstForm[t.key])}
                    onChange={(e) => setGstForm((p) => ({ ...p, [t.key]: e.target.checked }))}
                    className="h-4 w-4 accent-brand"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Invoice Footer Text</label>
                <input
                  type="text"
                  value={gstForm.invoiceFooter || ''}
                  onChange={(e) => setGstForm((p) => ({ ...p, invoiceFooter: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Terms &amp; Conditions</label>
                <input
                  type="text"
                  value={gstForm.termsAndConditions || ''}
                  onChange={(e) => setGstForm((p) => ({ ...p, termsAndConditions: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-[#F1F5F9] pt-4">
              {gstInitial && (
                <button
                  type="button"
                  onClick={() => setGstForm(gstInitial)}
                  className="cursor-pointer rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-muted hover:bg-surface"
                >
                  Reset Unsaved Changes
                </button>
              )}
              <button
                type="submit"
                disabled={!canManage || saving}
                className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save GST Settings'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
