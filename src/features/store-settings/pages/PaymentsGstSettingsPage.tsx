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
import { storeSettingsApi } from '@/features/store-settings/api/store-settings.api';
import { useAdminAuth } from '@/features/auth/context/AuthContext';
import { PaymentMethodsTab } from '../components/PaymentMethodsTab';
import { PaymentGatewayTab } from '../components/PaymentGatewayTab';
import { GstTab } from '../components/GstTab';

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
        storeSettingsApi.getPaymentSettings(),
        storeSettingsApi.getGstSettings(),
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
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to load payment & GST settings',
      );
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
      const res = await storeSettingsApi.updatePaymentMethod(m.id, {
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
      const res = await storeSettingsApi.updatePaymentMethod(m.id, {
        displayName: m.displayName,
        description: m.description || '',
        displayOrder: Number(m.displayOrder || 0),
        minOrderAmount:
          m.minOrderAmount !== '' && m.minOrderAmount !== null ? Number(m.minOrderAmount) : null,
        maxOrderAmount:
          m.maxOrderAmount !== '' && m.maxOrderAmount !== null ? Number(m.maxOrderAmount) : null,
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
      const res = await storeSettingsApi.updatePaymentGateway(gwForm);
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
      const res = await storeSettingsApi.testPaymentGateway(activeGw.id);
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
      const res = await storeSettingsApi.updateGstSettings(payload);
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
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-brand text-xl font-bold text-ink sm:text-2xl lg:text-3xl">Payments &amp; GST</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-ink-muted">
            Manage payment methods, gateway configuration and GST invoicing rules.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="self-start sm:self-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-surface"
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
            {toast.type === 'success' ? (
              <RiCheckLine className="h-4 w-4" />
            ) : (
              <RiErrorWarningLine className="h-4 w-4" />
            )}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
            <RiCloseLine className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap gap-2 pb-1">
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
              className={`shrink-0 whitespace-nowrap inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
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
        <PaymentMethodsTab
          methods={methods}
          canManage={canManage}
          handleToggleMethod={handleToggleMethod}
          setMethods={setMethods}
          handleSaveMethodRow={handleSaveMethodRow}
        />
      )}

      {/* Tab 2: Payment Gateway */}
      {tab === 'gateway' && (
        <PaymentGatewayTab
          handleSaveGateway={handleSaveGateway}
          activeGateway={activeGateway}
          gwForm={gwForm}
          setGwForm={setGwForm}
          canManage={canManage}
          testing={testing}
          handleTestGateway={handleTestGateway}
          saving={saving}
        />
      )}

      {/* Tab 3: GST & Invoice Settings */}
      {tab === 'gst' && (
        <GstTab
          handleSaveGst={handleSaveGst}
          gstForm={gstForm}
          setGstForm={setGstForm}
          stateCodes={stateCodes}
          gstInitial={gstInitial}
          canManage={canManage}
          saving={saving}
        />
      )}
    </div>
  );
};
