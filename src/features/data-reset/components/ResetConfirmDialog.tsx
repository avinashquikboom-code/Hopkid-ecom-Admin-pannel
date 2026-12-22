import React from 'react';
import { RiAlertLine } from '@remixicon/react';
import { CONFIRMATION_PHRASE } from '../lib/data-reset';

interface ResetConfirmDialogProps {
  preview: any;
  backupVerified: boolean;
  setBackupVerified: React.Dispatch<React.SetStateAction<boolean>>;
  backupReference: string;
  setBackupReference: React.Dispatch<React.SetStateAction<string>>;
  confirmationInput: string;
  setConfirmationInput: React.Dispatch<React.SetStateAction<string>>;
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
  executing: boolean;
  handleExecute: () => Promise<void>;
}

export const ResetConfirmDialog: React.FC<ResetConfirmDialogProps> = ({
  preview,
  backupVerified,
  setBackupVerified,
  backupReference,
  setBackupReference,
  confirmationInput,
  setConfirmationInput,
  setConfirmOpen,
  executing,
  handleExecute,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
          <RiAlertLine className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-brand text-xl font-bold text-ink">Confirm Safe Data Reset</h3>
          <p className="mt-1 text-xs text-ink-muted">
            This operation will permanently remove non-protected records in{' '}
            <strong>{preview.categories.join(', ')}</strong>. Protected invoices, payments, and
            audit logs remain intact.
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
                I confirm a verified database backup/snapshot has been created and a recovery plan
                is ready.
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
            Type{' '}
            <code className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-rose-700">
              {CONFIRMATION_PHRASE}
            </code>{' '}
            to authorize:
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
);
