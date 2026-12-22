import React from 'react';
import { RiCloseLine, RiShieldKeyholeLine } from '@remixicon/react';
import { type AuditLogRow } from '../lib/audit-logs';

interface AuditLogDetailDrawerProps {
  setSelectedLog: React.Dispatch<React.SetStateAction<AuditLogRow | null>>;
  selectedLog: AuditLogRow;
  diffEntries: { field: string; before: any; after: any }[];
}

export const AuditLogDetailDrawer: React.FC<AuditLogDetailDrawerProps> = ({
  setSelectedLog,
  selectedLog,
  diffEntries,
}) => (
  <div
    className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
    onClick={() => setSelectedLog(null)}
  >
    <div
      className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Sticky Header */}
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="font-brand text-xl font-bold text-ink">Audit Event Details</h2>
          <p className="font-mono text-xs text-ink-muted">{selectedLog.id}</p>
        </div>
        <button
          type="button"
          onClick={() => setSelectedLog(null)}
          aria-label="Close drawer"
          className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-[#F1F5F9]"
        >
          <RiCloseLine className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4">
          <div>
            <span className="text-ink-muted">Timestamp</span>
            <p className="mt-0.5 font-semibold text-ink">
              {new Date(selectedLog.createdAt).toLocaleString()}
            </p>
          </div>
          <div>
            <span className="text-ink-muted">Status</span>
            <p className="mt-0.5 font-bold text-ink">
              {selectedLog.status}
              {selectedLog.errorCode ? ` (${selectedLog.errorCode})` : ''}
            </p>
          </div>
          <div>
            <span className="text-ink-muted">User Name &amp; Email</span>
            <p className="mt-0.5 font-semibold text-ink">
              {selectedLog.actorNameSnapshot || 'System'}
            </p>
            <p className="text-[11px] text-ink-muted">{selectedLog.actorEmailSnapshot || '—'}</p>
          </div>
          <div>
            <span className="text-ink-muted">User ID &amp; Role</span>
            <p className="mt-0.5 font-mono text-[11px] text-ink">
              {selectedLog.actorUserId || 'System'}
            </p>
            <p className="text-[11px] text-ink-muted">{selectedLog.actorRoleSnapshot || '—'}</p>
          </div>
          <div>
            <span className="text-ink-muted">Module &amp; Action</span>
            <p className="mt-0.5 font-semibold text-brand">{selectedLog.module}</p>
            <p className="font-mono text-[11px] text-ink">{selectedLog.action}</p>
          </div>
          <div>
            <span className="text-ink-muted">Target Entity &amp; ID</span>
            <p className="mt-0.5 font-semibold text-ink">{selectedLog.entityType || '—'}</p>
            <p className="font-mono text-[11px] text-ink-muted">{selectedLog.entityId || '—'}</p>
          </div>
        </div>

        <div>
          <h3 className="mb-1.5 font-bold tracking-wider text-ink-muted uppercase">Description</h3>
          <p className="rounded-xl border border-line bg-white p-3 text-sm text-ink">
            {selectedLog.description || '—'}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4">
          <h3 className="mb-2 flex items-center gap-1.5 font-bold tracking-wider text-ink-muted uppercase">
            <RiShieldKeyholeLine className="h-3.5 w-3.5" />
            Request &amp; Network Context
          </h3>
          <div className="space-y-1.5 font-mono text-[11px] text-ink">
            <div>
              <span className="text-ink-muted">Route: </span>
              {selectedLog.requestMethod || '—'} {selectedLog.apiRoute || '—'}
            </div>
            <div>
              <span className="text-ink-muted">IP Address: </span>
              {selectedLog.ipAddress || '—'}
            </div>
            <div>
              <span className="text-ink-muted">Request ID: </span>
              {selectedLog.requestId || '—'}
            </div>
            <div className="break-all">
              <span className="text-ink-muted">User Agent: </span>
              {selectedLog.userAgent || '—'}
            </div>
          </div>
        </div>

        {diffEntries.length > 0 && (
          <div>
            <h3 className="mb-2 font-bold tracking-wider text-ink-muted uppercase">
              Change Comparison (Before → After)
            </h3>
            <div className="overflow-hidden rounded-xl border border-line">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface text-[11px] font-semibold text-ink-muted uppercase">
                    <th className="px-3 py-2">Field</th>
                    <th className="px-3 py-2">Before</th>
                    <th className="px-3 py-2">After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {diffEntries.map((d) => (
                    <tr key={d.field}>
                      <td className="px-3 py-2 font-mono font-semibold text-ink">{d.field}</td>
                      <td className="px-3 py-2 text-rose-700">
                        {d.before === undefined ? '—' : JSON.stringify(d.before)}
                      </td>
                      <td className="px-3 py-2 text-emerald-700">
                        {d.after === undefined ? '—' : JSON.stringify(d.after)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
          <div>
            <h3 className="mb-1.5 font-bold tracking-wider text-ink-muted uppercase">
              Additional Metadata
            </h3>
            <pre className="overflow-x-auto rounded-xl border border-line bg-surface p-3 text-[11px] text-ink">
              {JSON.stringify(selectedLog.metadata, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  </div>
);
