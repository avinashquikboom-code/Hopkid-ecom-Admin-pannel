import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RiRefreshLine,
  RiSearchLine,
  RiEyeLine,
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiStarFill,
  RiRefund2Line,
  RiChatQuoteLine,
  RiTimeLine,
  RiTruckLine,
} from '@remixicon/react';
import { returnsApi } from '../services/returns.api';
import { refundsApi } from '../services/refunds.api';
import { productReviewsApi } from '../services/product-reviews.api';
import { useAdminAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/returns-reviews/StatusBadge';
import { ConfirmActionDialog } from '../components/returns-reviews/ConfirmActionDialog';

type MainTab = 'returns' | 'reviews';

const RETURN_STATUS_OPTIONS = [
  'REQUESTED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'PICKUP_SCHEDULED',
  'PICKED_UP',
  'RECEIVED',
  'INSPECTED',
  'COMPLETED',
  'REFUNDED',
  'CANCELLED',
];

const REFUND_STATUS_OPTIONS = ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'];
const REVIEW_STATUS_OPTIONS = ['PENDING', 'APPROVED', 'REJECTED', 'FLAGGED'];

export const ReturnsAndReviewsPage: React.FC = () => {
  const { hasPermission } = useAdminAuth();
  const canManageReturns = hasPermission('returns.manage');
  const canManageRefunds = hasPermission('refunds.manage');
  const canModerateReviews = hasPermission('reviews.moderate');

  const [tab, setTab] = useState<MainTab>('returns');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Returns state
  const [returnsList, setReturnsList] = useState<any[]>([]);
  const [returnsStats, setReturnsStats] = useState<any>({
    totalRequests: 0,
    pendingRequests: 0,
    approvedReturns: 0,
    rejectedReturns: 0,
    refundPending: 0,
    refundCompleted: 0,
    totalRefundedAmount: 0,
  });
  const [retMeta, setRetMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [retSearch, setRetSearch] = useState('');
  const [retStatus, setRetStatus] = useState('');
  const [refundStatusFilter, setRefundStatusFilter] = useState('');
  const [retSortOrder, setRetSortOrder] = useState<'desc' | 'asc'>('desc');
  const [retPage, setRetPage] = useState(1);
  const [retLimit, setRetLimit] = useState<10 | 20 | 50 | 100>(20);
  const [retLoading, setRetLoading] = useState(true);
  const [retError, setRetError] = useState<string | null>(null);

  // Return drawer + refund form
  const [selectedReturn, setSelectedReturn] = useState<any | null>(null);
  const [returnNote, setReturnNote] = useState('');
  const [refundAmountInput, setRefundAmountInput] = useState('');
  const [refundMethodInput, setRefundMethodInput] = useState('MANUAL_BANK');
  const [actionLoading, setActionLoading] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsStats, setReviewsStats] = useState<any>({
    totalReviews: 0,
    pendingReviews: 0,
    approvedReviews: 0,
    rejectedReviews: 0,
    flaggedReviews: 0,
    averageRating: 0,
  });
  const [revMeta, setRevMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [revSearch, setRevSearch] = useState('');
  const [revStatus, setRevStatus] = useState('');
  const [revRating, setRevRating] = useState('');
  const [revSortOrder, setRevSortOrder] = useState<'desc' | 'asc'>('desc');
  const [revPage, setRevPage] = useState(1);
  const [revLimit, setRevLimit] = useState<10 | 20 | 50 | 100>(20);
  const [revLoading, setRevLoading] = useState(true);
  const [revError, setRevError] = useState<string | null>(null);

  // Review drawer
  const [selectedReview, setSelectedReview] = useState<any | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  // Confirmation dialog
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadReturns = useCallback(async () => {
    setRetLoading(true);
    setRetError(null);
    try {
      const [listRes, statsRes] = await Promise.all([
        returnsApi.list({
          page: retPage,
          limit: retLimit,
          search: retSearch.trim() || undefined,
          status: retStatus || undefined,
          refundStatus: refundStatusFilter || undefined,
          sortOrder: retSortOrder,
        }),
        returnsApi.stats(),
      ]);
      setReturnsList(listRes.data || []);
      if (listRes.meta) setRetMeta(listRes.meta);
      if (statsRes.data) setReturnsStats(statsRes.data);
    } catch (err) {
      setRetError(err instanceof Error ? err.message : 'Failed to load returns');
    } finally {
      setRetLoading(false);
    }
  }, [retPage, retLimit, retSearch, retStatus, refundStatusFilter, retSortOrder]);

  const loadReviews = useCallback(async () => {
    setRevLoading(true);
    setRevError(null);
    try {
      const [listRes, statsRes] = await Promise.all([
        productReviewsApi.list({
          page: revPage,
          limit: revLimit,
          search: revSearch.trim() || undefined,
          status: revStatus || undefined,
          rating: revRating || undefined,
          sortOrder: revSortOrder,
        }),
        productReviewsApi.stats(),
      ]);
      setReviews(listRes.data || []);
      if (listRes.meta) setRevMeta(listRes.meta);
      if (statsRes.data) setReviewsStats(statsRes.data);
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Failed to load reviews');
    } finally {
      setRevLoading(false);
    }
  }, [revPage, revLimit, revSearch, revStatus, revRating, revSortOrder]);

  useEffect(() => {
    void loadReturns();
  }, [loadReturns]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const openReturnDrawer = async (r: any) => {
    setSelectedReturn(r);
    setReturnNote(r.adminNotes || '');
    setRefundAmountInput(String(r.refundAmount && Number(r.refundAmount) > 0 ? r.refundAmount : r.order?.grandTotal || ''));
    try {
      const res = await returnsApi.get(r.id);
      setSelectedReturn(res.data);
    } catch {
      // keep existing row
    }
  };

  const runReturnAction = async (fn: () => Promise<any>, successMsg: string) => {
    setActionLoading(true);
    try {
      const res = await fn();
      setSelectedReturn(res.data);
      showToast('success', successMsg);
      await loadReturns();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleInitiateRefund = async () => {
    if (!selectedReturn || !canManageRefunds) return;
    const amt = Number(refundAmountInput);
    if (!amt || amt <= 0) {
      showToast('error', 'Enter a valid positive refund amount.');
      return;
    }
    setActionLoading(true);
    try {
      await refundsApi.create({
        returnRequestId: selectedReturn.id,
        orderId: selectedReturn.orderId,
        refundAmount: amt,
        refundMethod: refundMethodInput,
        idempotencyKey: `ret-ref-${selectedReturn.id}-${amt}`,
        note: returnNote || undefined,
      });
      const updated = await returnsApi.get(selectedReturn.id);
      setSelectedReturn(updated.data);
      showToast('success', `Refund of ₹${amt} initiated.`);
      await loadReturns();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to initiate refund');
    } finally {
      setActionLoading(false);
    }
  };

  const handleProcessRefund = async (refund: any) => {
    if (!canManageRefunds) return;
    setActionLoading(true);
    try {
      await refundsApi.process(refund.id, {
        manualConfirmed: refund.refundMethod !== 'GATEWAY',
        note: 'Processed by admin',
      });
      const updated = await returnsApi.get(selectedReturn.id);
      setSelectedReturn(updated.data);
      showToast('success', 'Refund processed.');
      await loadReturns();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to process refund');
    } finally {
      setActionLoading(false);
    }
  };

  const openReviewDrawer = async (rev: any) => {
    setSelectedReview(rev);
    setReviewNote(rev.adminNotes || '');
    try {
      const res = await productReviewsApi.get(rev.id);
      setSelectedReview(res.data);
    } catch {
      // keep existing
    }
  };

  const runReviewModeration = async (fn: () => Promise<any>, successMsg: string) => {
    setActionLoading(true);
    try {
      const res = await fn();
      setSelectedReview(res.data);
      showToast('success', successMsg);
      await loadReviews();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Moderation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingBadgeCount = Number(returnsStats.pendingRequests || 0) + Number(reviewsStats.pendingReviews || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-brand text-2xl font-bold text-ink sm:text-3xl">
              Returns &amp; Reviews
            </h1>
            {pendingBadgeCount > 0 && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {pendingBadgeCount} Pending
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-ink-muted">
            Manage customer return requests, refunds and product review moderation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void (tab === 'returns' ? loadReturns() : loadReviews())}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-surface"
        >
          <RiRefreshLine className={`h-4 w-4 ${(tab === 'returns' ? retLoading : revLoading) ? 'animate-spin' : ''}`} />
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

      {/* Main Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('returns')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            tab === 'returns'
              ? 'bg-brand text-white'
              : 'border border-line bg-white text-ink-muted hover:bg-surface'
          }`}
        >
          <RiRefund2Line className="h-4 w-4" />
          Returns &amp; Refunds ({returnsStats.totalRequests})
        </button>
        <button
          type="button"
          onClick={() => setTab('reviews')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            tab === 'reviews'
              ? 'bg-brand text-white'
              : 'border border-line bg-white text-ink-muted hover:bg-surface'
          }`}
        >
          <RiChatQuoteLine className="h-4 w-4" />
          Product Reviews ({reviewsStats.totalReviews})
        </button>
      </div>

      {/* TAB 1: RETURNS & REFUNDS */}
      {tab === 'returns' && (
        <div className="space-y-5">
          {/* Overview Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              { label: 'Total Requests', value: returnsStats.totalRequests, cls: 'text-ink' },
              { label: 'Pending', value: returnsStats.pendingRequests, cls: 'text-amber-600' },
              { label: 'Approved', value: returnsStats.approvedReturns, cls: 'text-emerald-600' },
              { label: 'Rejected', value: returnsStats.rejectedReturns, cls: 'text-rose-600' },
              { label: 'Refund Pending', value: returnsStats.refundPending, cls: 'text-indigo-600' },
              { label: 'Refund Done', value: returnsStats.refundCompleted, cls: 'text-brand' },
              {
                label: 'Total Refunded',
                value: `₹${Number(returnsStats.totalRefundedAmount || 0).toLocaleString('en-IN')}`,
                cls: 'text-brand',
              },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-line bg-white p-3.5 shadow-2xs">
                <p className="text-[11px] font-semibold text-ink-muted uppercase">{c.label}</p>
                <p className={`mt-1 font-brand text-xl font-bold ${c.cls}`}>{c.value}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={retSearch}
                onChange={(e) => {
                  setRetSearch(e.target.value);
                  setRetPage(1);
                }}
                placeholder="Search return, order, customer, product..."
                className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-xs"
              />
            </div>

            <select
              value={retStatus}
              onChange={(e) => {
                setRetStatus(e.target.value);
                setRetPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Return Statuses</option>
              {RETURN_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>

            <select
              value={refundStatusFilter}
              onChange={(e) => {
                setRefundStatusFilter(e.target.value);
                setRetPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Refund Statuses</option>
              {REFUND_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={retSortOrder}
              onChange={(e) => setRetSortOrder(e.target.value as 'asc' | 'desc')}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>

          {retError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {retError}
            </div>
          )}

          {/* Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                    <th className="px-4 py-3">Return ID</th>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Request Date</th>
                    <th className="px-4 py-3">Return Status</th>
                    <th className="px-4 py-3">Refund Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {retLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={9} className="px-4 py-4">
                          <div className="h-4 w-full rounded bg-slate-100" />
                        </td>
                      </tr>
                    ))
                  ) : returnsList.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-ink-muted">
                        No return requests found.
                      </td>
                    </tr>
                  ) : (
                    returnsList.map((r) => {
                      const latestRefund = r.refunds?.[0];
                      const firstItem = r.order?.items?.[0];
                      return (
                        <tr key={r.id} className="hover:bg-brand/5">
                          <td className="px-4 py-3 font-mono text-ink-muted">{r.id.slice(0, 8)}…</td>
                          <td className="px-4 py-3 font-mono font-bold text-brand">
                            {r.order?.orderNumber || '—'}
                          </td>
                          <td className="px-4 py-3 font-semibold text-ink">
                            {r.order?.customer?.fullName || 'Customer'}
                          </td>
                          <td className="px-4 py-3 text-ink-muted">
                            {firstItem?.productName || 'Order Items'}
                          </td>
                          <td className="max-w-[200px] truncate px-4 py-3 text-ink-muted">{r.reason}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-ink-muted">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={r.status} />
                          </td>
                          <td className="px-4 py-3">
                            {latestRefund ? (
                              <StatusBadge status={latestRefund.status} />
                            ) : (
                              <span className="text-[#94A3B8]">Not Initiated</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => void openReturnDrawer(r)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 py-1 font-semibold hover:border-brand hover:text-brand"
                            >
                              <RiEyeLine className="h-3.5 w-3.5" />
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Return Cards */}
          <div className="space-y-3 md:hidden">
            {returnsList.map((r) => (
              <div key={r.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono font-bold text-brand">{r.order?.orderNumber}</p>
                    <p className="font-semibold text-ink">{r.order?.customer?.fullName || 'Customer'}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <p className="mt-2 text-ink-muted">{r.reason}</p>
                <div className="mt-3 flex justify-end">
                  <button type="button" onClick={() => void openReturnDrawer(r)} className="font-bold text-brand">
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs sm:flex-row">
            <div className="flex items-center gap-3">
              <span>
                Page {retMeta.page} of {retMeta.totalPages} ({retMeta.total} total)
              </span>
              <select
                value={retLimit}
                onChange={(e) => {
                  setRetLimit(Number(e.target.value) as 10 | 20 | 50 | 100);
                  setRetPage(1);
                }}
                className="rounded-lg border border-line px-2 py-1"
              >
                {[10, 20, 50, 100].map((n) => (
                  <option key={n} value={n}>{n} / page</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={retPage <= 1}
                onClick={() => setRetPage((p) => p - 1)}
                className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={retPage >= retMeta.totalPages}
                onClick={() => setRetPage((p) => p + 1)}
                className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCT REVIEWS */}
      {tab === 'reviews' && (
        <div className="space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Reviews', value: reviewsStats.totalReviews, cls: 'text-ink' },
              { label: 'Pending', value: reviewsStats.pendingReviews, cls: 'text-amber-600' },
              { label: 'Approved', value: reviewsStats.approvedReviews, cls: 'text-emerald-600' },
              { label: 'Rejected', value: reviewsStats.rejectedReviews, cls: 'text-rose-600' },
              { label: 'Flagged', value: reviewsStats.flaggedReviews, cls: 'text-orange-600' },
              { label: 'Avg Rating', value: `${reviewsStats.averageRating} ★`, cls: 'text-brand' },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-line bg-white p-3.5 shadow-2xs">
                <p className="text-[11px] font-semibold text-ink-muted uppercase">{c.label}</p>
                <p className={`mt-1 font-brand text-xl font-bold ${c.cls}`}>{c.value}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={revSearch}
                onChange={(e) => {
                  setRevSearch(e.target.value);
                  setRevPage(1);
                }}
                placeholder="Search customer, product, review..."
                className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-9 text-xs"
              />
            </div>

            <select
              value={revStatus}
              onChange={(e) => {
                setRevStatus(e.target.value);
                setRevPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Review Statuses</option>
              {REVIEW_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={revRating}
              onChange={(e) => {
                setRevRating(e.target.value);
                setRevPage(1);
              }}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="">All Ratings</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{r} Stars</option>
              ))}
            </select>

            <select
              value={revSortOrder}
              onChange={(e) => setRevSortOrder(e.target.value as 'asc' | 'desc')}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>

          {revError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {revError}
            </div>
          )}

          {/* Reviews Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
                    <th className="px-4 py-3">Review ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3">Title &amp; Description</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {revLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={8} className="px-4 py-4">
                          <div className="h-4 w-full rounded bg-slate-100" />
                        </td>
                      </tr>
                    ))
                  ) : reviews.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-ink-muted">
                        No product reviews submitted yet.
                      </td>
                    </tr>
                  ) : (
                    reviews.map((rev) => (
                      <tr key={rev.id} className="hover:bg-brand/5">
                        <td className="px-4 py-3 font-mono text-ink-muted">{rev.id.slice(0, 8)}…</td>
                        <td className="px-4 py-3 font-semibold text-ink">{rev.authorName}</td>
                        <td className="px-4 py-3 font-semibold text-brand">{rev.product?.name || 'Product'}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                            {rev.rating} <RiStarFill className="h-3.5 w-3.5" />
                          </span>
                        </td>
                        <td className="max-w-[260px] px-4 py-3">
                          <p className="truncate font-semibold text-ink">{rev.title || '—'}</p>
                          <p className="truncate text-ink-muted">{rev.comment || ''}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-ink-muted">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={rev.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void openReviewDrawer(rev)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 py-1 font-semibold hover:border-brand hover:text-brand"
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

          {/* Mobile Review Cards */}
          <div className="space-y-3 md:hidden">
            {reviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-brand">{rev.product?.name}</p>
                    <p className="font-semibold text-ink">{rev.authorName} · {rev.rating}★</p>
                  </div>
                  <StatusBadge status={rev.status} />
                </div>
                <p className="mt-2 text-ink-muted">{rev.comment || rev.title}</p>
                <div className="mt-3 flex justify-end">
                  <button type="button" onClick={() => void openReviewDrawer(rev)} className="font-bold text-brand">
                    Moderate →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-xs sm:flex-row">
            <div className="flex items-center gap-3">
              <span>
                Page {revMeta.page} of {revMeta.totalPages} ({revMeta.total} reviews)
              </span>
              <select
                value={revLimit}
                onChange={(e) => {
                  setRevLimit(Number(e.target.value) as 10 | 20 | 50 | 100);
                  setRevPage(1);
                }}
                className="rounded-lg border border-line px-2 py-1"
              >
                {[10, 20, 50, 100].map((n) => (
                  <option key={n} value={n}>{n} / page</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={revPage <= 1}
                onClick={() => setRevPage((p) => p - 1)}
                className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={revPage >= revMeta.totalPages}
                onClick={() => setRevPage((p) => p + 1)}
                className="cursor-pointer rounded-lg border px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Details & Refund Right Drawer */}
      {selectedReturn && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
          onClick={() => setSelectedReturn(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-brand text-xl font-bold text-ink">
                  Return {selectedReturn.order?.orderNumber || selectedReturn.id.slice(0, 8)}
                </h2>
                <p className="font-mono text-xs text-ink-muted">{selectedReturn.id}</p>
              </div>
              <button type="button" onClick={() => setSelectedReturn(null)} className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]">
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4">
                <div>
                  <span className="text-ink-muted">Customer</span>
                  <p className="font-bold text-ink">{selectedReturn.order?.customer?.fullName || 'Guest'}</p>
                  <p className="text-ink-muted">{selectedReturn.order?.customer?.email || '—'}</p>
                  <p className="text-ink-muted">{selectedReturn.order?.customer?.phone || '—'}</p>
                </div>
                <div>
                  <span className="text-ink-muted">Order &amp; Status</span>
                  <p className="font-mono font-bold text-brand">{selectedReturn.order?.orderNumber}</p>
                  <p>Total: ₹{selectedReturn.order?.grandTotal} ({selectedReturn.order?.paymentStatus})</p>
                  <div className="mt-1"><StatusBadge status={selectedReturn.status} /></div>
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 font-bold text-ink-muted uppercase">Return Reason &amp; Description</h3>
                <div className="rounded-xl border border-line p-3">
                  <p className="font-semibold text-ink">{selectedReturn.reason}</p>
                  {selectedReturn.description && <p className="mt-1 text-ink-muted">{selectedReturn.description}</p>}
                </div>
              </div>

              {canManageReturns && (
                <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
                  <h3 className="font-bold text-ink uppercase">Return Workflow Actions</h3>
                  <textarea
                    rows={2}
                    value={returnNote}
                    onChange={(e) => setReturnNote(e.target.value)}
                    placeholder="Admin notes or inspection comments..."
                    className="w-full rounded-xl border border-line bg-white px-3 py-2"
                  />
                  <div className="flex flex-wrap gap-2">
                    {(selectedReturn.allowedTransitions || []).includes('APPROVED') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          void runReturnAction(
                            () => returnsApi.approve(selectedReturn.id, { adminNotes: returnNote }),
                            'Return approved.'
                          )
                        }
                        className="cursor-pointer rounded-lg bg-brand px-3 py-1.5 font-semibold text-white hover:bg-brand-dark"
                      >
                        Approve Return
                      </button>
                    )}
                    {(selectedReturn.allowedTransitions || []).includes('UNDER_REVIEW') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          void runReturnAction(
                            () => returnsApi.requestInfo(selectedReturn.id, { note: returnNote }),
                            'Requested additional info.'
                          )
                        }
                        className="cursor-pointer rounded-lg border border-line bg-white px-3 py-1.5 font-semibold"
                      >
                        Request Info
                      </button>
                    )}
                    {(selectedReturn.allowedTransitions || []).includes('PICKUP_SCHEDULED') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          void runReturnAction(
                            () => returnsApi.schedulePickup(selectedReturn.id, { adminNotes: returnNote }),
                            'Pickup scheduled.'
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white"
                      >
                        <RiTruckLine className="h-3.5 w-3.5" />
                        Schedule Pickup
                      </button>
                    )}
                    {(selectedReturn.allowedTransitions || []).includes('RECEIVED') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          void runReturnAction(
                            () => returnsApi.receive(selectedReturn.id, { adminNotes: returnNote }),
                            'Marked as received.'
                          )
                        }
                        className="cursor-pointer rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white"
                      >
                        Mark Received
                      </button>
                    )}
                    {(selectedReturn.allowedTransitions || []).includes('INSPECTED') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          void runReturnAction(
                            () => returnsApi.completeInspection(selectedReturn.id, { adminNotes: returnNote }),
                            'Inspection completed.'
                          )
                        }
                        className="cursor-pointer rounded-lg bg-cyan-600 px-3 py-1.5 font-semibold text-white"
                      >
                        Complete Inspection
                      </button>
                    )}
                    {(selectedReturn.allowedTransitions || []).includes('REJECTED') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          setConfirmState({
                            open: true,
                            title: 'Reject Return Request?',
                            description: 'This will notify the customer and close the return request.',
                            confirmLabel: 'Reject Return',
                            danger: true,
                            onConfirm: async () => {
                              setConfirmState(null);
                              await runReturnAction(
                                () => returnsApi.reject(selectedReturn.id, { adminNotes: returnNote }),
                                'Return rejected.'
                              );
                            },
                          })
                        }
                        className="cursor-pointer rounded-lg border border-rose-200 bg-white px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        Reject Return
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Refunds Section */}
              <div className="space-y-3 rounded-xl border border-line p-4">
                <h3 className="font-bold text-ink uppercase">Refund Management</h3>
                {(selectedReturn.refunds || []).length > 0 ? (
                  <div className="space-y-2">
                    {selectedReturn.refunds.map((rf: any) => (
                      <div key={rf.id} className="flex items-center justify-between rounded-lg border border-[#F1F5F9] bg-surface p-3">
                        <div>
                          <p className="font-bold text-ink">₹{rf.refundAmount} ({rf.refundMethod})</p>
                          <p className="font-mono text-[11px] text-ink-muted">Ref: {rf.gatewayRefundId || rf.id.slice(0, 8)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={rf.status} />
                          {canManageRefunds && rf.status === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() => void handleProcessRefund(rf)}
                              className="cursor-pointer rounded-lg bg-brand px-2.5 py-1 font-semibold text-white"
                            >
                              Process
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  canManageRefunds &&
                  ['APPROVED', 'RECEIVED', 'INSPECTED', 'COMPLETED'].includes(selectedReturn.status) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input
                        type="number"
                        value={refundAmountInput}
                        onChange={(e) => setRefundAmountInput(e.target.value)}
                        placeholder="Amount (₹)"
                        className="rounded-xl border border-line px-3 py-2"
                      />
                      <select
                        value={refundMethodInput}
                        onChange={(e) => setRefundMethodInput(e.target.value)}
                        className="rounded-xl border border-line px-3 py-2"
                      >
                        <option value="MANUAL_BANK">Manual Bank Transfer</option>
                        <option value="MANUAL_UPI">Manual UPI</option>
                        <option value="STORE_CREDIT">Store Credit</option>
                        <option value="GATEWAY">Payment Gateway (Razorpay)</option>
                      </select>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void handleInitiateRefund()}
                        className="cursor-pointer rounded-xl bg-brand px-3 py-2 font-semibold text-white hover:bg-brand-dark"
                      >
                        Initiate Refund
                      </button>
                    </div>
                  )
                )}
              </div>

              {/* Status History */}
              {Array.isArray(selectedReturn.statusHistory) && selectedReturn.statusHistory.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-1 font-bold text-ink-muted uppercase">
                    <RiTimeLine className="h-3.5 w-3.5" />
                    Status History
                  </h3>
                  <div className="space-y-1.5 rounded-xl border border-line bg-surface p-3">
                    {selectedReturn.statusHistory.map((h: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-[11px]">
                        <span><strong>{h.from} → {h.to}</strong> {h.note ? `(${h.note})` : ''}</span>
                        <span className="text-ink-muted">{new Date(h.changedAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Review Details Right Drawer */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
          onClick={() => setSelectedReview(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-brand text-xl font-bold text-ink">
                  Review Moderation
                </h2>
                <p className="font-mono text-xs text-ink-muted">{selectedReview.id}</p>
              </div>
              <button type="button" onClick={() => setSelectedReview(null)} className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]">
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4">
                <div>
                  <span className="text-ink-muted">Customer</span>
                  <p className="font-bold text-ink">{selectedReview.authorName}</p>
                  <p className="text-ink-muted">{selectedReview.authorEmail || '—'}</p>
                </div>
                <div>
                  <span className="text-ink-muted">Product</span>
                  <p className="font-bold text-brand">{selectedReview.product?.name}</p>
                  <Link to="/products" className="text-[11px] font-semibold text-ink underline">
                    View Products →
                  </Link>
                </div>
                <div>
                  <span className="text-ink-muted">Rating</span>
                  <p className="mt-0.5 font-bold text-amber-600">{selectedReview.rating} / 5 ★</p>
                </div>
                <div>
                  <span className="text-ink-muted">Current Status</span>
                  <div className="mt-0.5"><StatusBadge status={selectedReview.status} /></div>
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 font-bold text-ink-muted uppercase">Review Content</h3>
                <div className="rounded-xl border border-line p-3.5">
                  <p className="text-sm font-bold text-ink">{selectedReview.title || 'Untitled Review'}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{selectedReview.comment || 'No comment provided.'}</p>
                </div>
              </div>

              {canModerateReviews && (
                <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
                  <h3 className="font-bold text-ink uppercase">Moderation Actions</h3>
                  <textarea
                    rows={2}
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Moderation notes..."
                    className="w-full rounded-xl border border-line bg-white px-3 py-2"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() =>
                        void runReviewModeration(
                          () => productReviewsApi.approve(selectedReview.id, { adminNotes: reviewNote }),
                          'Review approved and product rating synced.'
                        )
                      }
                      className="cursor-pointer rounded-lg bg-brand px-3 py-1.5 font-semibold text-white hover:bg-brand-dark"
                    >
                      Approve Review
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() =>
                        setConfirmState({
                          open: true,
                          title: 'Reject Review?',
                          description: 'Rejected reviews are hidden from public storefront and excluded from product ratings.',
                          confirmLabel: 'Reject Review',
                          danger: true,
                          onConfirm: async () => {
                            setConfirmState(null);
                            await runReviewModeration(
                              () => productReviewsApi.reject(selectedReview.id, { adminNotes: reviewNote }),
                              'Review rejected.'
                            );
                          },
                        })
                      }
                      className="cursor-pointer rounded-lg border border-rose-200 bg-white px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      Reject / Remove
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() =>
                        setConfirmState({
                          open: true,
                          title: 'Flag Review?',
                          description: 'Flagged reviews are removed from public display pending further investigation.',
                          confirmLabel: 'Flag Review',
                          onConfirm: async () => {
                            setConfirmState(null);
                            await runReviewModeration(
                              () => productReviewsApi.flag(selectedReview.id, { adminNotes: reviewNote }),
                              'Review flagged.'
                            );
                          },
                        })
                      }
                      className="cursor-pointer rounded-lg border border-orange-200 bg-white px-3 py-1.5 font-semibold text-orange-600 hover:bg-orange-50"
                    >
                      Flag Review
                    </button>
                  </div>
                </div>
              )}

              {Array.isArray(selectedReview.moderationHistory) && selectedReview.moderationHistory.length > 0 && (
                <div>
                  <h3 className="mb-2 font-bold text-ink-muted uppercase">Moderation History</h3>
                  <div className="space-y-1.5 rounded-xl border border-line bg-surface p-3">
                    {selectedReview.moderationHistory.map((h: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-[11px]">
                        <span><strong>{h.from} → {h.to}</strong> {h.notes ? `(${h.notes})` : ''}</span>
                        <span className="text-ink-muted">{new Date(h.moderatedAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmActionDialog
        open={Boolean(confirmState?.open)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        loading={actionLoading}
        onConfirm={() => {
          if (confirmState) void confirmState.onConfirm();
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};
