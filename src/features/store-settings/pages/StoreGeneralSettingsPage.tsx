import React, { useEffect, useState } from 'react';
import { RiCheckLine, RiErrorWarningLine, RiCloseLine, RiRefreshLine } from '@remixicon/react';
import { storeSettingsApi } from '@/features/store-settings/api/store-settings.api';
import { useAdminAuth } from '@/features/auth/context/AuthContext';
import { StoreIdentityCard } from '../components/StoreIdentityCard';
import { StoreContactCard } from '../components/StoreContactCard';
import { StorePreferencesCards } from '../components/StorePreferencesCards';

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
      const res = await storeSettingsApi.getStoreGeneralSettings();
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
      const res = await storeSettingsApi.updateStoreGeneralSettings(payload);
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
      const res = await storeSettingsApi.uploadStoreLogo(file, type);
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
      const res = await storeSettingsApi.removeStoreLogo(type);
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

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* A. Store Information & Branding */}
      <StoreIdentityCard
        form={form}
        uploading={uploading}
        canManage={canManage}
        handleUploadImage={handleUploadImage}
        handleRemoveImage={handleRemoveImage}
        updateField={updateField}
      />

      {/* B. Store Address */}
      <StoreContactCard form={form} updateField={updateField} />

      {/* C. Regional & D. Operational Settings */}
      <StorePreferencesCards form={form} updateField={updateField} />
    </form>
  );
};
