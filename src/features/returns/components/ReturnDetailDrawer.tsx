import React from 'react';
import { RiCloseLine, RiTimeLine, RiTruckLine } from '@remixicon/react';
import { returnsApi } from '../api/returns.api';
import { StatusBadge } from './StatusBadge';

interface ReturnDetailDrawerProps {
  setSelectedReturn: React.Dispatch<any>;
  selectedReturn: any;
  canManageReturns: boolean;
  returnNote: string;
  setReturnNote: React.Dispatch<React.SetStateAction<string>>;
  actionLoading: boolean;
  runReturnAction: (fn: () => Promise<any>, successMsg: string) => Promise<void>;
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
  canManageRefunds: boolean;
  handleProcessRefund: (refund: any) => Promise<void>;
  refundAmountInput: string;
  setRefundAmountInput: React.Dispatch<React.SetStateAction<string>>;
  refundMethodInput: string;
  setRefundMethodInput: React.Dispatch<React.SetStateAction<string>>;
  handleInitiateRefund: () => Promise<void>;
}

export const ReturnDetailDrawer: React.FC<ReturnDetailDrawerProps> = ({
  setSelectedReturn,
  selectedReturn,
  canManageReturns,
  returnNote,
  setReturnNote,
  actionLoading,
  runReturnAction,
  setConfirmState,
  canManageRefunds,
  handleProcessRefund,
  refundAmountInput,
  setRefundAmountInput,
  refundMethodInput,
  setRefundMethodInput,
  handleInitiateRefund,
}) => (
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
        <button
          type="button"
          onClick={() => setSelectedReturn(null)}
          className="cursor-pointer rounded-lg p-1.5 hover:bg-[#F1F5F9]"
        >
          <RiCloseLine className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4">
          <div>
            <span className="text-ink-muted">Customer</span>
            <p className="font-bold text-ink">
              {selectedReturn.order?.customer?.fullName || 'Guest'}
            </p>
            <p className="text-ink-muted">{selectedReturn.order?.customer?.email || '—'}</p>
            <p className="text-ink-muted">{selectedReturn.order?.customer?.phone || '—'}</p>
          </div>
          <div>
            <span className="text-ink-muted">Order &amp; Status</span>
            <p className="font-mono font-bold text-brand">{selectedReturn.order?.orderNumber}</p>
            <p>
              Total: ₹{selectedReturn.order?.grandTotal} ({selectedReturn.order?.paymentStatus})
            </p>
            <div className="mt-1">
              <StatusBadge status={selectedReturn.status} />
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-1.5 font-bold text-ink-muted uppercase">
            Return Reason &amp; Description
          </h3>
          <div className="rounded-xl border border-line p-3">
            <p className="font-semibold text-ink">{selectedReturn.reason}</p>
            {selectedReturn.description && (
              <p className="mt-1 text-ink-muted">{selectedReturn.description}</p>
            )}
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
                      'Return approved.',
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
                      'Requested additional info.',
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
                      () =>
                        returnsApi.schedulePickup(selectedReturn.id, { adminNotes: returnNote }),
                      'Pickup scheduled.',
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
                      'Marked as received.',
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
                      () =>
                        returnsApi.completeInspection(selectedReturn.id, {
                          adminNotes: returnNote,
                        }),
                      'Inspection completed.',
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
                          'Return rejected.',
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
                <div
                  key={rf.id}
                  className="flex items-center justify-between rounded-lg border border-[#F1F5F9] bg-surface p-3"
                >
                  <div>
                    <p className="font-bold text-ink">
                      ₹{rf.refundAmount} ({rf.refundMethod})
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      Ref: {rf.gatewayRefundId || rf.id.slice(0, 8)}
                    </p>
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
                  <span>
                    <strong>
                      {h.from} → {h.to}
                    </strong>{' '}
                    {h.note ? `(${h.note})` : ''}
                  </span>
                  <span className="text-ink-muted">{new Date(h.changedAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);
