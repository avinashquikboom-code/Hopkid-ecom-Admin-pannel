import React from 'react';
import { Link } from 'react-router-dom';
import { RiCloseLine } from '@remixicon/react';
import { productReviewsApi } from '../api/product-reviews.api';
import { StatusBadge } from './StatusBadge';

interface ReviewDetailDrawerProps {
  setSelectedReview: React.Dispatch<any>;
  selectedReview: any;
  canModerateReviews: boolean;
  reviewNote: string;
  setReviewNote: React.Dispatch<React.SetStateAction<string>>;
  actionLoading: boolean;
  runReviewModeration: (fn: () => Promise<any>, successMsg: string) => Promise<void>;
  setConfirmState: React.Dispatch<
    React.SetStateAction<{
      open: boolean;
      title: string;
      description: string;
      confirmLabel: string;
      danger?: boolean | undefined;
      onConfirm: () => Promise<void>;
    } | null>
  >;
}

export const ReviewDetailDrawer: React.FC<ReviewDetailDrawerProps> = ({
  setSelectedReview,
  selectedReview,
  canModerateReviews,
  reviewNote,
  setReviewNote,
  actionLoading,
  runReviewModeration,
  setConfirmState,
}) => (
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
          <h2 className="font-brand text-xl font-bold text-ink">Review Moderation</h2>
          <p className="font-mono text-xs text-ink-muted">{selectedReview.id}</p>
        </div>
        <button
          type="button"
          onClick={() => setSelectedReview(null)}
          className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]"
        >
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
            <div className="mt-0.5">
              <StatusBadge status={selectedReview.status} />
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-1.5 font-bold text-ink-muted uppercase">Review Content</h3>
          <div className="rounded-xl border border-line p-3.5">
            <p className="text-sm font-bold text-ink">
              {selectedReview.title || 'Untitled Review'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {selectedReview.comment || 'No comment provided.'}
            </p>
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
                    'Review approved and product rating synced.',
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
                    description:
                      'Rejected reviews are hidden from public storefront and excluded from product ratings.',
                    confirmLabel: 'Reject Review',
                    danger: true,
                    onConfirm: async () => {
                      setConfirmState(null);
                      await runReviewModeration(
                        () =>
                          productReviewsApi.reject(selectedReview.id, { adminNotes: reviewNote }),
                        'Review rejected.',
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
                    description:
                      'Flagged reviews are removed from public display pending further investigation.',
                    confirmLabel: 'Flag Review',
                    onConfirm: async () => {
                      setConfirmState(null);
                      await runReviewModeration(
                        () => productReviewsApi.flag(selectedReview.id, { adminNotes: reviewNote }),
                        'Review flagged.',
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

        {Array.isArray(selectedReview.moderationHistory) &&
          selectedReview.moderationHistory.length > 0 && (
            <div>
              <h3 className="mb-2 font-bold text-ink-muted uppercase">Moderation History</h3>
              <div className="space-y-1.5 rounded-xl border border-line bg-surface p-3">
                {selectedReview.moderationHistory.map((h: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <span>
                      <strong>
                        {h.from} → {h.to}
                      </strong>{' '}
                      {h.notes ? `(${h.notes})` : ''}
                    </span>
                    <span className="text-ink-muted">
                      {new Date(h.moderatedAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
      </div>
    </div>
  </div>
);
