import React from 'react';

interface UserDetailDrawerProps {
  detailUser: any;
  setDetailUser: React.Dispatch<any>;
  handleResetPassword: (id: string) => Promise<void>;
  handleRevokeSessions: (id: string) => Promise<void>;
}

export const UserDetailDrawer: React.FC<UserDetailDrawerProps> = ({
  detailUser,
  setDetailUser,
  handleResetPassword,
  handleRevokeSessions,
}) => (
  <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
    <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl text-xs space-y-4">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h2 className="text-lg font-extrabold text-ink">{detailUser.fullName}</h2>
        <button
          type="button"
          onClick={() => setDetailUser(null)}
          className="font-bold text-ink-muted"
        >
          Close
        </button>
      </div>
      <div className="rounded-xl bg-surface p-3 space-y-1">
        <p>
          Email: <span className="font-bold">{detailUser.email}</span>
        </p>
        <p>
          Role: <span className="font-bold text-brand-dark">{detailUser.role?.name}</span>
        </p>
        <p>
          Status: <span className="font-bold">{detailUser.isActive ? 'Active' : 'Inactive'}</span>
        </p>
        <p>
          Active Sessions: <span className="font-bold">{detailUser.sessions?.length || 0}</span>
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => void handleResetPassword(detailUser.id)}
          className="flex-1 rounded-xl border border-line py-2 font-bold hover:bg-mint"
        >
          Reset Password
        </button>
        <button
          type="button"
          onClick={() => void handleRevokeSessions(detailUser.id)}
          className="flex-1 rounded-xl border border-rose-200 py-2 font-bold text-[#DB1215] hover:bg-rose-50"
        >
          Revoke Sessions
        </button>
      </div>
      <div>
        <p className="mb-1.5 font-bold text-ink">
          Effective Permissions ({detailUser.effectivePermissions?.length || 0})
        </p>
        <div className="flex flex-wrap gap-1">
          {(detailUser.effectivePermissions || []).map((perm: string) => (
            <span
              key={perm}
              className="rounded bg-mint px-2 py-0.5 font-mono text-[10px] text-brand-dark"
            >
              {perm}
            </span>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1.5 font-bold text-ink">Audit Activity History</p>
        <div className="space-y-1.5">
          {(detailUser.activity || []).length === 0 ? (
            <p className="text-ink-muted">No audit events recorded yet.</p>
          ) : (
            detailUser.activity.map((a: any) => (
              <div key={a.id} className="rounded-lg border border-line p-2">
                <p className="font-bold text-ink">{a.action}</p>
                <p className="text-[10px] text-ink-muted">
                  {new Date(a.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  </div>
);
