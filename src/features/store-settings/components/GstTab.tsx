import React from 'react';

interface GstTabProps {
  handleSaveGst: (e: React.FormEvent<Element>) => Promise<void>;
  gstForm: Record<string, any>;
  setGstForm: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  stateCodes: { code: string; name: string }[];
  gstInitial: any;
  canManage: boolean;
  saving: boolean;
}

export const GstTab: React.FC<GstTabProps> = ({
  handleSaveGst,
  gstForm,
  setGstForm,
  stateCodes,
  gstInitial,
  canManage,
  saving,
}) => (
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
            <option value="DESTINATION_BASED">
              Destination-Based (CGST/SGST intra-state, IGST inter-state)
            </option>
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
            onChange={(e) =>
              setGstForm((p) => ({ ...p, nextInvoiceNumber: Number(e.target.value) }))
            }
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
          <label
            key={t.key}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#F1F5F9] bg-surface p-3 text-xs font-semibold text-ink"
          >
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
          <label className="mb-1 block text-xs font-semibold text-ink">
            Terms &amp; Conditions
          </label>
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
);
