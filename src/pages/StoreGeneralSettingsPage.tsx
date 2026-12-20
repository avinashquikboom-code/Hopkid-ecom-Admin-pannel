import React, { useEffect, useState } from 'react';
import {
  RiStore2Line,
  RiMapPinLine,
  RiGlobalLine,
  RiSettings4Line,
  RiUploadCloud2Line,
  RiDeleteBin6Line,
  RiCheckLine,
  RiErrorWarningLine,
  RiCloseLine,
  RiRefreshLine,
} from '@remixicon/react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { useAdminAuth } from '../context/AuthContext';

export const StoreGeneralSettingsPage: React.FC = () => {
  const { hasPermission } = useAdminAuth();
  const canManage = hasPermission('store_settings.manage');

  const [initialData, setInitialData] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'logo' | 'favicon' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ecommerceAdminApi.getStoreGeneralSettings();
      setInitialData(res.data);
      setForm(res.data || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load store general settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, []);

  const isDirty = Boolean(initialData && JSON.stringify(initialData) !== JSON.stringify(form));

  const updateField = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    if (initialData) {
      setForm(initialData);
      showToast('success', 'Unsaved changes reverted.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || saving) return;
    if (!form.storeName?.trim()) {
      showToast('error', 'Store Name is required.');
      return;
    }
    if (!form.businessEmail?.includes('@')) {
      showToast('error', 'Valid Business Email is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        storeName: form.storeName,
        legalBusinessName: form.legalBusinessName,
        description: form.description || '',
        businessEmail: form.businessEmail,
        businessPhone: form.businessPhone,
        alternatePhone: form.alternatePhone || '',
        websiteUrl: form.websiteUrl || '',
        addressLine1: form.addressLine1 || '',
        addressLine2: form.addressLine2 || '',
        country: form.country || 'India',
        state: form.state || '',
        city: form.city || '',
        district: form.district || '',
        pincode: form.pincode || '',
        gstin: form.gstin || '',
        registeredAddress: form.registeredAddress || '',
        currency: form.currency || 'INR',
        currencySymbol: form.currencySymbol || '₹',
        timezone: form.timezone || 'Asia/Kolkata',
        dateFormat: form.dateFormat || 'DD/MM/YYYY',
        timeFormat: form.timeFormat || '12h',
        defaultLanguage: form.defaultLanguage || 'en',
        storeStatus: form.storeStatus || 'ACTIVE',
        maintenanceMode: Boolean(form.maintenanceMode),
        displayContactInfo: Boolean(form.displayContactInfo),
        allowCustomerRegistration: Boolean(form.allowCustomerRegistration),
        defaultOrderStatus: form.defaultOrderStatus || 'PENDING',
        enableGuestCheckout: Boolean(form.enableGuestCheckout),
      };
      const res = await ecommerceAdminApi.updateStoreGeneralSettings(payload);
      setInitialData(res.data);
      setForm(res.data);
      showToast('success', 'Store general settings saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async (file: File | undefined, type: 'logo' | 'favicon') => {
    if (!file || !canManage) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Image must be 5MB or smaller.');
      return;
    }
    setUploading(type);
    try {
      const res = await ecommerceAdminApi.uploadStoreLogo(file, type);
      setInitialData(res.data);
      setForm(res.data);
      showToast('success', `Store ${type} uploaded.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : `Failed to upload ${type}`);
    } finally {
      setUploading(null);
    }
  };

  const handleRemoveImage = async (type: 'logo' | 'favicon') => {
    if (!canManage) return;
    setUploading(type);
    try {
      const res = await ecommerceAdminApi.removeStoreLogo(type);
      setInitialData(res.data);
      setForm(res.data);
      showToast('success', `Store ${type} removed.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : `Failed to remove ${type}`);
    } finally {
      setUploading(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-line bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-white" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Store General Settings
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Manage store identity, business details, contact information and regional preferences.
          </p>
          {initialData?.updatedAt && (
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              Last updated: {new Date(initialData.updatedAt).toLocaleString()}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadSettings()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-surface"
          >
            <RiRefreshLine className="h-4 w-4" />
            Reload
          </button>
          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-surface"
            >
              Reset Unsaved
            </button>
          )}
          <button
            type="submit"
            disabled={!canManage || saving || !isDirty}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RiCheckLine className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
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

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* A. Store Information & Branding */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <h2 className="mb-4 flex items-center gap-2 font-brand text-lg font-bold text-ink">
          <RiStore2Line className="h-5 w-5 text-brand" />
          Store Information &amp; Branding
        </h2>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Logo Upload */}
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs font-bold text-ink">Store Logo</p>
            <div className="mt-3 flex items-center gap-4">
              <div className="flex h-16 w-28 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-2">
                {form.logoUrl ? (
                  <img src={form.logoUrl} alt="Store Logo" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-[11px] text-[#94A3B8]">No Logo</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark">
                  <RiUploadCloud2Line className="h-3.5 w-3.5" />
                  {uploading === 'logo' ? 'Uploading...' : form.logoUrl ? 'Replace' : 'Upload'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={!canManage || uploading !== null}
                    onChange={(e) => void handleUploadImage(e.target.files?.[0], 'logo')}
                  />
                </label>
                {form.logoUrl && (
                  <button
                    type="button"
                    onClick={() => void handleRemoveImage('logo')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <RiDeleteBin6Line className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Favicon Upload */}
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs font-bold text-ink">Store Favicon</p>
            <div className="mt-3 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-2">
                {form.faviconUrl ? (
                  <img src={form.faviconUrl} alt="Favicon" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-[11px] text-[#94A3B8]">None</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#F1F5F9]">
                  <RiUploadCloud2Line className="h-3.5 w-3.5" />
                  {uploading === 'favicon' ? 'Uploading...' : form.faviconUrl ? 'Replace' : 'Upload'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/x-icon"
                    className="hidden"
                    disabled={!canManage || uploading !== null}
                    onChange={(e) => void handleUploadImage(e.target.files?.[0], 'favicon')}
                  />
                </label>
                {form.faviconUrl && (
                  <button
                    type="button"
                    onClick={() => void handleRemoveImage('favicon')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <RiDeleteBin6Line className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Store Name *</label>
            <input
              type="text"
              value={form.storeName || ''}
              onChange={(e) => updateField('storeName', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Legal Business Name</label>
            <input
              type="text"
              value={form.legalBusinessName || ''}
              onChange={(e) => updateField('legalBusinessName', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Website URL</label>
            <input
              type="url"
              value={form.websiteUrl || ''}
              onChange={(e) => updateField('websiteUrl', e.target.value)}
              placeholder="https://hopkid.in"
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Business Email *</label>
            <input
              type="email"
              value={form.businessEmail || ''}
              onChange={(e) => updateField('businessEmail', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Business Phone *</label>
            <input
              type="text"
              value={form.businessPhone || ''}
              onChange={(e) => updateField('businessPhone', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Alternate Phone</label>
            <input
              type="text"
              value={form.alternatePhone || ''}
              onChange={(e) => updateField('alternatePhone', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-ink">Store Description</label>
            <textarea
              rows={2}
              value={form.description || ''}
              onChange={(e) => updateField('description', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* B. Store Address */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <h2 className="mb-4 flex items-center gap-2 font-brand text-lg font-bold text-ink">
          <RiMapPinLine className="h-5 w-5 text-brand" />
          Store Address
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Address Line 1</label>
            <input
              type="text"
              value={form.addressLine1 || ''}
              onChange={(e) => updateField('addressLine1', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Address Line 2</label>
            <input
              type="text"
              value={form.addressLine2 || ''}
              onChange={(e) => updateField('addressLine2', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Country</label>
            <input
              type="text"
              value={form.country || 'India'}
              onChange={(e) => updateField('country', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">State</label>
            <input
              type="text"
              value={form.state || ''}
              onChange={(e) => updateField('state', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">City</label>
            <input
              type="text"
              value={form.city || ''}
              onChange={(e) => updateField('city', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">District</label>
            <input
              type="text"
              value={form.district || ''}
              onChange={(e) => updateField('district', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Pincode</label>
            <input
              type="text"
              value={form.pincode || ''}
              onChange={(e) => updateField('pincode', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">GSTIN</label>
            <input
              type="text"
              value={form.gstin || ''}
              onChange={(e) => updateField('gstin', e.target.value.toUpperCase())}
              placeholder="27AABCH1234F1Z5"
              className="w-full rounded-xl border border-line px-3 py-2 font-mono text-sm"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-ink">Registered Business Address</label>
            <textarea
              rows={2}
              value={form.registeredAddress || ''}
              onChange={(e) => updateField('registeredAddress', e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* C. Regional & D. Operational Settings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <h2 className="mb-4 flex items-center gap-2 font-brand text-lg font-bold text-ink">
            <RiGlobalLine className="h-5 w-5 text-brand" />
            Regional Settings
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Currency</label>
              <input
                type="text"
                value={form.currency || 'INR'}
                onChange={(e) => updateField('currency', e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Currency Symbol</label>
              <input
                type="text"
                value={form.currencySymbol || '₹'}
                onChange={(e) => updateField('currencySymbol', e.target.value)}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Timezone</label>
              <select
                value={form.timezone || 'Asia/Kolkata'}
                onChange={(e) => updateField('timezone', e.target.value)}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Date Format</label>
              <select
                value={form.dateFormat || 'DD/MM/YYYY'}
                onChange={(e) => updateField('dateFormat', e.target.value)}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Time Format</label>
              <select
                value={form.timeFormat || '12h'}
                onChange={(e) => updateField('timeFormat', e.target.value)}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              >
                <option value="12h">12-hour (AM/PM)</option>
                <option value="24h">24-hour</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Default Language</label>
              <select
                value={form.defaultLanguage || 'en'}
                onChange={(e) => updateField('defaultLanguage', e.target.value)}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <h2 className="mb-4 flex items-center gap-2 font-brand text-lg font-bold text-ink">
            <RiSettings4Line className="h-5 w-5 text-brand" />
            Store Operational Settings
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Store Status</label>
                <select
                  value={form.storeStatus || 'ACTIVE'}
                  onChange={(e) => updateField('storeStatus', e.target.value)}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                >
                  <option value="ACTIVE">Active (Accepting Orders)</option>
                  <option value="PAUSED">Paused</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Default Order Status</label>
                <select
                  value={form.defaultOrderStatus || 'PENDING'}
                  onChange={(e) => updateField('defaultOrderStatus', e.target.value)}
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                </select>
              </div>
            </div>

            {[
              { key: 'maintenanceMode', label: 'Maintenance Mode', desc: 'Temporarily show maintenance banner on storefront' },
              { key: 'displayContactInfo', label: 'Display Store Contact Information', desc: 'Show business email & phone on website/app footer' },
              { key: 'allowCustomerRegistration', label: 'Allow Customer Registration', desc: 'Enable new parent/customer signups' },
              { key: 'enableGuestCheckout', label: 'Enable Guest Checkout', desc: 'Allow checkout without creating an account' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between rounded-xl border border-[#F1F5F9] bg-surface px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-bold text-ink">{item.label}</p>
                  <p className="text-[11px] text-ink-muted">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(form[item.key])}
                  onClick={() => updateField(item.key, !form[item.key])}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    form[item.key] ? 'bg-brand' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                      form[item.key] ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
};
