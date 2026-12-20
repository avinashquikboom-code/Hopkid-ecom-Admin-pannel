import React, { useEffect, useMemo, useState } from 'react';
import {
  RiDatabase2Line,
  RiShieldCheckLine,
  RiAlertLine,
  RiCheckLine,
  RiCloseLine,
  RiRefreshLine,
  RiHistoryLine,
  RiDeleteBin6Line,
  RiEyeLine,
  RiLockLine,
  RiErrorWarningLine,
} from '@remixicon/react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { useAdminAuth } from '../context/AuthContext';

interface CategoryStat {
  key: string;
  label: string;
  group: string;
  eligibility: 'ELIGIBLE' | 'PROTECTED_PARTIAL' | 'BLOCKED_IF_REFERENCED';
  highImpact: boolean;
  description: string;
  totalRecords: number;
  activeRecords: number;
  archivedRecords: number;
  relatedRecordCount: number;
  lastUpdatedAt: string | null;
}

type ResetScope = 'SELECTED_MODULES' | 'TEMPORARY_DATA' | 'SELECTED_RECORDS';

const CONFIRMATION_PHRASE = 'RESET HOPKID DATA';

export const DataResetPage: React.FC = () => {
  const { admin } = useAdminAuth();
  const isSuperAdmin = admin?.role === 'SUPER_ADMIN';

  const [tab, setTab] = useState<'workspace' | 'history'>('workspace');
  const [categories, setCategories] = useState<CategoryStat[]>([]);
  const [protectedSummary, setProtectedSummary] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Selection & scope
  const [scope, setScope] = useState<ResetScope>('SELECTED_MODULES');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedIdsText, setSelectedIdsText] = useState<Record<string, string>>({});

  // Preview & execution
  const [previewLoading, setPreviewLoading] = useState(false);
  const [preview, setPreview] = useState<any | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmationInput, setConfirmationInput] = useState('');
  const [backupVerified, setBackupVerified] = useState(false);
  const [backupReference, setBackupReference] = useState('');
  const [executing, setExecuting] = useState(false);
  const [lastResult, setLastResult] = useState<any | null>(null);

  // History
  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [detailOp, setDetailOp] = useState<any | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ecommerceAdminApi.getDataResetOverview();
      setCategories(res.data.categories || []);
      setProtectedSummary(res.data.protectedSummary || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data reset overview');
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await ecommerceAdminApi.getDataResetHistory(1, 25);
      setHistory(res.data || []);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load reset history');
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
    void loadHistory();
  }, []);

  const toggleCategory = (key: string) => {
    setPreview(null);
    setSelectedCategories((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleScopeChange = (nextScope: ResetScope) => {
    setScope(nextScope);
    setPreview(null);
    if (nextScope === 'TEMPORARY_DATA') {
      setSelectedCategories(['temporary_data', 'cart_data', 'notifications']);
    }
  };

  const buildSelectedIdsPayload = () => {
    if (scope !== 'SELECTED_RECORDS') return undefined;
    const out: Record<string, string[]> = {};
    for (const key of selectedCategories) {
      const raw = selectedIdsText[key] || '';
      const ids = raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (ids.length) out[key] = ids;
    }
    return out;
  };

  const handlePreview = async () => {
    if (selectedCategories.length === 0) {
      showToast('error', 'Select at least one data category to preview dependencies.');
      return;
    }
    setPreviewLoading(true);
    setPreview(null);
    try {
      const res = await ecommerceAdminApi.previewDataReset({
        scope,
        categories: selectedCategories,
        selectedIds: buildSelectedIdsPayload(),
      });
      setPreview(res.data);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to generate dependency preview');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleExecute = async () => {
    if (!preview) return;
    if (confirmationInput !== CONFIRMATION_PHRASE) {
      showToast('error', `Type "${CONFIRMATION_PHRASE}" exactly to confirm.`);
      return;
    }
    if (preview.requiresBackupVerification && (!backupVerified || !backupReference.trim())) {
      showToast('error', 'Backup verification and backup reference ID are required.');
      return;
    }

    setExecuting(true);
    try {
      const idempotencyKey = `reset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await ecommerceAdminApi.executeDataReset({
        scope,
        categories: selectedCategories,
        selectedIds: buildSelectedIdsPayload(),
        confirmationPhrase: confirmationInput,
        backupVerified,
        backupReference: backupReference.trim() || undefined,
        idempotencyKey,
      });

      setLastResult(res.data);
      setConfirmOpen(false);
      setConfirmationInput('');
      setBackupVerified(false);
      setBackupReference('');
      setPreview(null);
      setSelectedCategories([]);
      showToast('success', `Data reset completed. Audit Ref: ${res.data.auditReference}`);
      await Promise.all([loadOverview(), loadHistory()]);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Data reset execution failed');
    } finally {
      setExecuting(false);
    }
  };

  const openOperationDetails = async (id: string) => {
    try {
      const res = await ecommerceAdminApi.getDataResetDetails(id);
      setDetailOp(res.data);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load operation details');
    }
  };

  const groupedCategories = useMemo(() => {
    const groups: Record<string, CategoryStat[]> = {};
    for (const c of categories) {
      if (!groups[c.group]) groups[c.group] = [];
      groups[c.group].push(c);
    }
    return groups;
  }, [categories]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
            Data Management &amp; Safe Reset
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Analyze foreign-key dependencies, preview impact, and execute audited data resets while protecting financial &amp; compliance history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('workspace')}
            className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'workspace'
                ? 'bg-brand text-white'
                : 'border border-line bg-white text-ink-muted hover:bg-[#F5F5F5]'
            }`}
          >
            Reset Workspace
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('history');
              void loadHistory();
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'history'
                ? 'bg-brand text-white'
                : 'border border-line bg-white text-ink-muted hover:bg-[#F5F5F5]'
            }`}
          >
            <RiHistoryLine className="h-4 w-4" />
            Reset History ({history.length})
          </button>
        </div>
      </div>

      {/* Super Admin Notice */}
      {!isSuperAdmin && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <RiLockLine className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Read-Only Preview Mode ({admin?.role})</p>
            <p className="mt-0.5 text-xs">
              You can inspect record counts, dependency previews, and reset history. Only a{' '}
              <strong>SUPER_ADMIN</strong> can execute destructive data resets.
            </p>
          </div>
        </div>
      )}

      {/* Toast */}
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
              <RiCheckLine className="h-4 w-4 shrink-0" />
            ) : (
              <RiErrorWarningLine className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer opacity-70 hover:opacity-100">
            <RiCloseLine className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Protected Records Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-mint p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <RiShieldCheckLine className="mt-0.5 h-5 w-5 shrink-0 text-brand-dark" />
            <div>
              <h2 className="font-brand text-base font-bold text-brand-dark">
                Protected Financial &amp; Compliance Records (Never Deleted)
              </h2>
              <p className="text-xs text-[#2E5E57]">
                Payment transactions, financial invoices, refund/return records, completed/paid orders, and audit history are strictly retained.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-brand-dark">
            <span className="rounded-lg bg-white/80 px-2.5 py-1">
              Payments: {protectedSummary.payments ?? 0}
            </span>
            <span className="rounded-lg bg-white/80 px-2.5 py-1">
              Invoices: {protectedSummary.invoices ?? 0}
            </span>
            <span className="rounded-lg bg-white/80 px-2.5 py-1">
              Returns: {protectedSummary.returns ?? 0}
            </span>
            <span className="rounded-lg bg-white/80 px-2.5 py-1">
              Protected Orders: {protectedSummary.protectedOrders ?? 0}
            </span>
            <span className="rounded-lg bg-white/80 px-2.5 py-1">
              Audit Logs: {protectedSummary.auditLogs ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Last Execution Result */}
      {lastResult && (
        <div className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="font-brand text-lg font-bold text-emerald-700">
              Reset Operation Completed — {lastResult.auditReference}
            </h3>
            <button
              type="button"
              onClick={() => setLastResult(null)}
              className="cursor-pointer text-xs font-semibold text-ink-muted hover:text-ink"
            >
              Dismiss
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(lastResult.affectedCounts || {}).map(([k, v]) => (
              <span
                key={k}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
              >
                {k}: {String(v)} affected
              </span>
            ))}
          </div>
        </div>
      )}

      {tab === 'workspace' ? (
        <>
          {/* Scope Selector */}
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-brand text-lg font-bold text-ink">
                  1. Choose Reset Scope &amp; Categories
                </h2>
                <p className="text-xs text-ink-muted">
                  Select only the data categories you intend to analyze. Related modules are never wiped silently.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadOverview()}
                disabled={loading}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-[#F5F5F5]"
              >
                <RiRefreshLine className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh Counts
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'SELECTED_MODULES' as const,
                  title: 'Selected Module Data',
                  desc: 'Reset all eligible records in the chosen categories.',
                },
                {
                  id: 'TEMPORARY_DATA' as const,
                  title: 'Temporary / Test Data',
                  desc: 'Clean expired sessions, reset tokens, guest carts, and notifications.',
                },
                {
                  id: 'SELECTED_RECORDS' as const,
                  title: 'Selected Records (IDs)',
                  desc: 'Target specific record UUIDs inside selected categories.',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleScopeChange(opt.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                    scope === opt.id
                      ? 'border-brand-dark bg-mint'
                      : 'border-line bg-surface hover:bg-white'
                  }`}
                >
                  <p className="text-sm font-bold text-ink">{opt.title}</p>
                  <p className="mt-1 text-xs text-ink-muted">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
              {error}
            </div>
          )}

          {/* Category Table / Cards */}
          {loading ? (
            <div className="h-64 animate-pulse rounded-2xl border border-line bg-white" />
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedCategories).map(([groupName, groupItems]) => (
                <div key={groupName} className="overflow-hidden rounded-2xl border border-line bg-white">
                  <div className="border-b border-line bg-surface px-5 py-3">
                    <h3 className="font-brand text-sm font-bold tracking-wider text-ink uppercase">
                      {groupName}
                    </h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#F0F0F0] text-xs font-semibold text-ink-muted uppercase">
                          <th className="w-12 px-4 py-3">Select</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">Total</th>
                          <th className="px-4 py-3">Active / Resettable</th>
                          <th className="px-4 py-3">Archived / Protected</th>
                          <th className="px-4 py-3">Related</th>
                          <th className="px-4 py-3">Eligibility</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F4F4]">
                        {groupItems.map((cat) => {
                          const checked = selectedCategories.includes(cat.key);
                          return (
                            <React.Fragment key={cat.key}>
                              <tr
                                onClick={() => toggleCategory(cat.key)}
                                className={`cursor-pointer transition ${
                                  checked ? 'bg-mint/60' : 'hover:bg-surface'
                                }`}
                              >
                                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleCategory(cat.key)}
                                    className="h-4 w-4 cursor-pointer accent-brand-dark"
                                  />
                                </td>
                                <td className="px-4 py-3">
                                  <p className="font-semibold text-ink">{cat.label}</p>
                                  <p className="text-xs text-ink-muted">{cat.description}</p>
                                </td>
                                <td className="px-4 py-3 font-semibold text-ink">
                                  {cat.totalRecords.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-ink">
                                  {cat.activeRecords.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-ink-muted">
                                  {cat.archivedRecords.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-ink-muted">
                                  {cat.relatedRecordCount.toLocaleString()}
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                      cat.eligibility === 'ELIGIBLE'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-amber-50 text-amber-700'
                                    }`}
                                  >
                                    {cat.eligibility === 'ELIGIBLE' ? 'Eligible' : 'Partial / Protected'}
                                  </span>
                                </td>
                              </tr>
                              {checked && scope === 'SELECTED_RECORDS' && (
                                <tr className="bg-surface">
                                  <td colSpan={7} className="px-4 py-3">
                                    <label className="mb-1 block text-xs font-semibold text-ink">
                                      Specific Record IDs for {cat.label} (comma-separated UUIDs)
                                    </label>
                                    <input
                                      type="text"
                                      value={selectedIdsText[cat.key] || ''}
                                      onChange={(e) =>
                                        setSelectedIdsText((prev) => ({
                                          ...prev,
                                          [cat.key]: e.target.value,
                                        }))
                                      }
                                      placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                                      className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink focus:border-brand-dark focus:outline-none"
                                    />
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action Bar for Step 2 */}
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-ink-muted">
              Selected Categories:{' '}
              <strong className="text-ink">{selectedCategories.length}</strong>
            </div>
            <button
              type="button"
              disabled={selectedCategories.length === 0 || previewLoading}
              onClick={() => void handlePreview()}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RiDatabase2Line className="h-4 w-4" />
              {previewLoading ? 'Analyzing Dependencies...' : '2. Preview Dependencies & Impact'}
            </button>
          </div>

          {/* Dependency Preview Panel */}
          {preview && (
            <div className="space-y-4 rounded-2xl border-2 border-brand-dark bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-brand text-xl font-bold text-ink">
                    3. Dependency &amp; Impact Preview
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Review exact record counts before approving execution.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand-dark">
                  Scope: {preview.scope}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Selected for Deletion */}
                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-rose-800 uppercase">
                    Selected for Deletion ({preview.summary?.totalSelectedForDeletion ?? 0})
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-rose-900">
                    {Object.entries(preview.selectedForDeletion || {}).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span>{k}</span>
                        <strong>{String(v)}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dependent Records */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-amber-800 uppercase">
                    Dependent Records Impacted ({preview.summary?.totalDependentRecords ?? 0})
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-amber-900">
                    {Object.keys(preview.dependentRecords || {}).length === 0 ? (
                      <p className="text-amber-700">No dependent child records affected.</p>
                    ) : (
                      Object.entries(preview.dependentRecords || {}).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span>{k}</span>
                          <strong>{String(v)}</strong>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Retained Records */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                    Retained / Protected Records
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-emerald-900">
                    {Object.entries(preview.retainedRecords || {}).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span>{k}</span>
                        <strong>{String(v)}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Blocking / Archived Records */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    Protected / Soft-Archived Instead of Hard Delete
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-slate-800">
                    {Object.keys(preview.blockingRecords || {}).length === 0 ? (
                      <p className="text-slate-500">No blocking foreign-key references detected.</p>
                    ) : (
                      Object.entries(preview.blockingRecords || {}).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span>{k}</span>
                          <strong>{String(v)}</strong>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="cursor-pointer rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink-muted hover:bg-[#F5F5F5]"
                >
                  Cancel Preview
                </button>
                <button
                  type="button"
                  disabled={!isSuperAdmin}
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RiDeleteBin6Line className="h-4 w-4" />
                  {isSuperAdmin ? '4. Proceed to Confirm Reset' : 'Super Admin Required to Execute'}
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Reset History Table */
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-brand text-lg font-bold text-ink">
              Data Reset Audit History
            </h2>
            <button
              type="button"
              onClick={() => void loadHistory()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#F5F5F5]"
            >
              <RiRefreshLine className={`h-3.5 w-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#F0F0F0] bg-surface text-xs font-semibold text-ink-muted uppercase">
                  <th className="px-4 py-3">Audit Reference</th>
                  <th className="px-4 py-3">Requested By</th>
                  <th className="px-4 py-3">Modules</th>
                  <th className="px-4 py-3">Scope</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Executed At</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F4]">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-ink-muted">
                      No data reset operations have been recorded yet.
                    </td>
                  </tr>
                ) : (
                  history.map((op) => (
                    <tr key={op.id} className="hover:bg-surface">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">
                        {op.auditReference}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink">
                        {op.requestedBy?.fullName || op.requestedById}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        {(op.categories || []).join(', ')}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">{op.scope}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            op.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700'
                              : op.status === 'FAILED'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {op.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        {new Date(op.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void openOperationDetails(op.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-ink hover:bg-[#F5F5F5]"
                        >
                          <RiEyeLine className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal */}
      {confirmOpen && preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <RiAlertLine className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-brand text-xl font-bold text-ink">
                  Confirm Safe Data Reset
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  This operation will permanently remove non-protected records in{' '}
                  <strong>{preview.categories.join(', ')}</strong>. Protected invoices, payments, and audit logs remain intact.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {preview.requiresBackupVerification && (
                <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs font-medium text-amber-900">
                    <input
                      type="checkbox"
                      checked={backupVerified}
                      onChange={(e) => setBackupVerified(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-brand-dark"
                    />
                    <span>
                      I confirm a verified database backup/snapshot has been created and a recovery plan is ready.
                    </span>
                  </label>
                  <input
                    type="text"
                    value={backupReference}
                    onChange={(e) => setBackupReference(e.target.value)}
                    placeholder="Backup / Snapshot Reference ID (e.g. pg_dump_20261219)"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs text-ink focus:border-brand-dark focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Type <code className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-rose-700">{CONFIRMATION_PHRASE}</code> to authorize:
                </label>
                <input
                  type="text"
                  value={confirmationInput}
                  onChange={(e) => setConfirmationInput(e.target.value)}
                  placeholder={CONFIRMATION_PHRASE}
                  className="w-full rounded-xl border border-line px-3 py-2.5 font-mono text-sm text-ink focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="cursor-pointer rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink-muted hover:bg-[#F5F5F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  executing ||
                  confirmationInput !== CONFIRMATION_PHRASE ||
                  (preview.requiresBackupVerification && (!backupVerified || !backupReference.trim()))
                }
                onClick={() => void handleExecute()}
                className="cursor-pointer rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {executing ? 'Executing Reset...' : 'Execute Approved Reset'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Operation Detail Drawer */}
      {detailOp && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-lg">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="font-brand text-lg font-bold text-ink">
                  Operation {detailOp.auditReference}
                </h3>
                <p className="text-xs text-ink-muted">ID: {detailOp.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOp(null)}
                className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-3.5">
                <div>
                  <span className="text-ink-muted">Status</span>
                  <p className="mt-0.5 font-bold text-ink">{detailOp.status}</p>
                </div>
                <div>
                  <span className="text-ink-muted">Scope</span>
                  <p className="mt-0.5 font-bold text-ink">{detailOp.scope}</p>
                </div>
                <div>
                  <span className="text-ink-muted">Requested By</span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {detailOp.requestedBy?.fullName || detailOp.requestedById}
                  </p>
                </div>
                <div>
                  <span className="text-ink-muted">Backup Ref</span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {detailOp.backupReference || 'N/A'}
                  </p>
                </div>
              </div>

              {detailOp.failureReason && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
                  <strong>Failure Reason:</strong> {detailOp.failureReason}
                </div>
              )}

              <div>
                <h4 className="mb-1.5 font-bold text-ink uppercase">Affected Records</h4>
                <pre className="overflow-x-auto rounded-xl border border-line bg-surface p-3 text-[11px] text-ink">
                  {JSON.stringify(detailOp.affectedCounts || {}, null, 2)}
                </pre>
              </div>

              <div>
                <h4 className="mb-1.5 font-bold text-ink uppercase">Retained Records</h4>
                <pre className="overflow-x-auto rounded-xl border border-line bg-surface p-3 text-[11px] text-ink">
                  {JSON.stringify(detailOp.retainedCounts || {}, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
