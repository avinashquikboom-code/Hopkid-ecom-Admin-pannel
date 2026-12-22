import React from 'react';

interface PaymentMethodsTabProps {
  methods: any[];
  canManage: boolean;
  handleToggleMethod: (m: any) => Promise<void>;
  setMethods: React.Dispatch<React.SetStateAction<any[]>>;
  handleSaveMethodRow: (m: any) => Promise<void>;
}

export const PaymentMethodsTab: React.FC<PaymentMethodsTabProps> = ({
  methods,
  canManage,
  handleToggleMethod,
  setMethods,
  handleSaveMethodRow,
}) => (
  <div className="space-y-3">
    {methods.map((m) => (
      <div key={m.id} className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-brand text-base font-bold text-ink">{m.displayName}</h3>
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
            <label className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Display Name
            </label>
            <input
              type="text"
              value={m.displayName}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) => (it.id === m.id ? { ...it, displayName: e.target.value } : it)),
                )
              }
              className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Display Order
            </label>
            <input
              type="number"
              value={m.displayOrder}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) => (it.id === m.id ? { ...it, displayOrder: e.target.value } : it)),
                )
              }
              className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Min Order (₹)
            </label>
            <input
              type="number"
              value={m.minOrderAmount ?? ''}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) =>
                    it.id === m.id ? { ...it, minOrderAmount: e.target.value } : it,
                  ),
                )
              }
              placeholder="No limit"
              className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Max Order (₹)
            </label>
            <input
              type="number"
              value={m.maxOrderAmount ?? ''}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) =>
                    it.id === m.id ? { ...it, maxOrderAmount: e.target.value } : it,
                  ),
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
);
