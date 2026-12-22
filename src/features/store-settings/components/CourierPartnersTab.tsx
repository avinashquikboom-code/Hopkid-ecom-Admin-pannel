import React from 'react';

interface CourierPartnersTabProps {
  couriers: any[];
  setCouriers: React.Dispatch<React.SetStateAction<any[]>>;
  canManage: boolean;
  handleSaveCourier: (c: any) => Promise<void>;
}

export const CourierPartnersTab: React.FC<CourierPartnersTabProps> = ({
  couriers,
  setCouriers,
  canManage,
  handleSaveCourier,
}) => (
  <div className="space-y-4">
    {couriers.map((c) => (
      <div key={c.id} className="rounded-2xl border border-line bg-white p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-brand text-lg font-bold text-ink">{c.name}</h3>
            <p className="text-xs text-ink-muted">
              Services: {(c.supportedServices || []).join(', ')} • Status: {c.status}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(c.isEnabled)}
            onClick={() =>
              setCouriers((prev) =>
                prev.map((it) => (it.id === c.id ? { ...it, isEnabled: !it.isEnabled } : it)),
              )
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              c.isEnabled ? 'bg-brand' : 'bg-slate-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                c.isEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Mode</label>
            <select
              value={c.mode || 'test'}
              onChange={(e) =>
                setCouriers((prev) =>
                  prev.map((it) => (it.id === c.id ? { ...it, mode: e.target.value } : it)),
                )
              }
              className="w-full rounded-xl border border-line px-3 py-2 text-xs"
            >
              <option value="test">Test</option>
              <option value="live">Live</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">API User Email</label>
            <input
              type="text"
              value={c.publicConfig?.email || ''}
              onChange={(e) =>
                setCouriers((prev) =>
                  prev.map((it) =>
                    it.id === c.id
                      ? {
                          ...it,
                          publicConfig: { ...(it.publicConfig || {}), email: e.target.value },
                        }
                      : it,
                  ),
                )
              }
              className="w-full rounded-xl border border-line px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              API Password {c.hasApiPassword ? `(${c.apiSecretMask})` : ''}
            </label>
            <input
              type="password"
              value={c._passwordInput || ''}
              onChange={(e) =>
                setCouriers((prev) =>
                  prev.map((it) =>
                    it.id === c.id ? { ...it, _passwordInput: e.target.value } : it,
                  ),
                )
              }
              placeholder={c.hasApiPassword ? 'Leave blank to keep saved' : 'Enter API password'}
              className="w-full rounded-xl border border-line px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={!canManage}
            onClick={() => void handleSaveCourier(c)}
            className="cursor-pointer rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
          >
            Save Courier Settings
          </button>
        </div>
      </div>
    ))}
  </div>
);
