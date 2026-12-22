import React from 'react';

const STYLES: Record<string, string> = {
  REQUESTED: 'bg-amber-50 text-amber-700 border-amber-200',
  UNDER_REVIEW: 'bg-sky-50 text-sky-700 border-sky-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  PICKUP_SCHEDULED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PICKED_UP: 'bg-violet-50 text-violet-700 border-violet-200',
  RECEIVED: 'bg-teal-50 text-teal-700 border-teal-200',
  INSPECTED: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REFUNDED: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  PROCESSING: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  FLAGGED: 'bg-orange-50 text-orange-700 border-orange-200',
};

export const StatusBadge: React.FC<{ status?: string | null }> = ({ status }) => {
  const s = status || 'PENDING';
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        STYLES[s] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {s.replace(/_/g, ' ')}
    </span>
  );
};
