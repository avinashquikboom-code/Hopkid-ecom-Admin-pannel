import React from 'react';
import { RiGlobalLine, RiSettings4Line } from '@remixicon/react';

interface StorePreferencesCardsProps {
  form: Record<string, any>;
  updateField: (key: string, value: any) => void;
}

export const StorePreferencesCards: React.FC<StorePreferencesCardsProps> = ({
  form,
  updateField,
}) => (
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
            <label className="mb-1 block text-xs font-semibold text-ink">
              Default Order Status
            </label>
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
          {
            key: 'maintenanceMode',
            label: 'Maintenance Mode',
            desc: 'Temporarily show maintenance banner on storefront',
          },
          {
            key: 'displayContactInfo',
            label: 'Display Store Contact Information',
            desc: 'Show business email & phone on website/app footer',
          },
          {
            key: 'allowCustomerRegistration',
            label: 'Allow Customer Registration',
            desc: 'Enable new parent/customer signups',
          },
          {
            key: 'enableGuestCheckout',
            label: 'Enable Guest Checkout',
            desc: 'Allow checkout without creating an account',
          },
        ].map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between rounded-xl border border-[#F1F5F9] bg-surface px-3.5 py-2.5"
          >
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
);
