import React from 'react';
import { RiCloseLine } from '@remixicon/react';

interface ResetOperationDrawerProps {
  detailOp: any;
  setDetailOp: React.Dispatch<any>;
}

export const ResetOperationDrawer: React.FC<ResetOperationDrawerProps> = ({
  detailOp,
  setDetailOp,
}) => (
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
            <p className="mt-0.5 font-semibold text-ink">{detailOp.backupReference || 'N/A'}</p>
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
);
