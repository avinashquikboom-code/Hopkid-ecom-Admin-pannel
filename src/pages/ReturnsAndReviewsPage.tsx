import React, { useEffect, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

export const ReturnsAndReviewsPage: React.FC = () => {
  const [returnsList, setReturnsList] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [ret, rev] = await Promise.all([
        ecommerceAdminApi.getReturns(),
        ecommerceAdminApi.getReviews(),
      ]);
      setReturnsList(ret.data || []);
      setReviews(rev.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load returns and reviews.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const updateReturnStatus = async (id: string, status: string) => {
    await ecommerceAdminApi.updateReturn(id, { status });
    await load();
  };

  const moderateReview = async (id: string, status: string) => {
    await ecommerceAdminApi.moderateReview(id, { status });
    await load();
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#DB1215]">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs space-y-3">
        <h2 className="text-lg font-extrabold text-[#242424]">Returns & Refunds</h2>
        {returnsList.length === 0 ? (
          <p className="text-xs text-[#545454]">No return requests pending.</p>
        ) : (
          <div className="divide-y divide-[#EBEBEB] text-xs">
            {returnsList.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="font-bold text-[#242424]">{r.order?.orderNumber} · {r.status}</p>
                  <p className="text-[#545454]">{r.reason}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => void updateReturnStatus(r.id, 'APPROVED')} className="rounded-lg bg-[#3BA38B] px-3 py-1 font-bold text-white">Approve</button>
                  <button type="button" onClick={() => void updateReturnStatus(r.id, 'REJECTED')} className="rounded-lg border border-rose-200 px-3 py-1 font-bold text-[#DB1215]">Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs space-y-3">
        <h2 className="text-lg font-extrabold text-[#242424]">Product Reviews Moderation</h2>
        {reviews.length === 0 ? (
          <p className="text-xs text-[#545454]">No reviews submitted yet.</p>
        ) : (
          <div className="divide-y divide-[#EBEBEB] text-xs">
            {reviews.map((rev) => (
              <div key={rev.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="font-bold text-[#242424]">{rev.product?.name} · {rev.rating}★ by {rev.authorName} ({rev.status})</p>
                  <p className="text-[#545454]">{rev.comment || rev.title}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => void moderateReview(rev.id, 'APPROVED')} className="rounded-lg bg-[#3BA38B] px-3 py-1 font-bold text-white">Approve</button>
                  <button type="button" onClick={() => void moderateReview(rev.id, 'REJECTED')} className="rounded-lg border border-rose-200 px-3 py-1 font-bold text-[#DB1215]">Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
