import React from 'react';

interface ShippingMethodsTabProps {
  methods: any[];
  setMethods: React.Dispatch<React.SetStateAction<any[]>>;
  canManage: boolean;
  handleSaveMethod: (m: any) => Promise<void>;
}

export const ShippingMethodsTab: React.FC<ShippingMethodsTabProps> = ({
  methods,
  setMethods,
  canManage,
  handleSaveMethod,
}) => (
  <div className="space-y-3">
    {methods.map((m) => (
      <div key={m.id} className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Method Name
            </label>
            <input
              type="text"
              value={m.name}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) => (it.id === m.id ? { ...it, name: e.target.value } : it)),
                )
              }
              className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Base Charge (₹)
            </label>
            <input
              type="number"
              value={m.charge}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) => (it.id === m.id ? { ...it, charge: e.target.value } : it)),
                )
              }
              className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Estimated Time
            </label>
            <input
              type="text"
              value={m.estimatedDeliveryTime}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) =>
                    it.id === m.id ? { ...it, estimatedDeliveryTime: e.target.value } : it,
                  ),
                )
              }
              className="w-full rounded-xl border border-line px-3 py-1.5 text-xs"
            />
          </div>
          <div className="flex items-center gap-2 pt-5">
            <input
              type="checkbox"
              checked={Boolean(m.isActive)}
              onChange={(e) =>
                setMethods((prev) =>
                  prev.map((it) => (it.id === m.id ? { ...it, isActive: e.target.checked } : it)),
                )
              }
              className="h-4 w-4 accent-brand"
            />
            <span className="text-xs font-semibold">Active</span>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              disabled={!canManage}
              onClick={() => void handleSaveMethod(m)}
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
