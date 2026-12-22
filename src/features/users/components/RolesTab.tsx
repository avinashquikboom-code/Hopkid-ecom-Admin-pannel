import React from 'react';

import { type TabKey } from '../lib/users-roles';

interface RolesTabProps {
  roles: any[];
  setMatrixRoleId: React.Dispatch<React.SetStateAction<string>>;
  setMatrixPermIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  setTab: React.Dispatch<React.SetStateAction<TabKey>>;
  hasPermission: (perm?: string | undefined) => boolean;
  handleDeleteRole: (r: any) => Promise<void>;
}

export const RolesTab: React.FC<RolesTabProps> = ({
  roles,
  setMatrixRoleId,
  setMatrixPermIds,
  setTab,
  hasPermission,
  handleDeleteRole,
}) => (
  <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-2xs">
    <table className="w-full text-left text-xs">
      <thead className="border-b border-line bg-surface text-ink-muted uppercase">
        <tr>
          <th className="px-4 py-3">Role</th>
          <th className="px-4 py-3">Description</th>
          <th className="px-4 py-3">Users</th>
          <th className="px-4 py-3">Permissions</th>
          <th className="px-4 py-3">Type</th>
          <th className="px-4 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {roles.map((r) => (
          <tr key={r.id} className="hover:bg-mint/40">
            <td className="px-4 py-3 font-bold text-ink">
              <div>{r.name}</div>
              <div className="text-[11px] font-mono text-ink-muted">{r.code}</div>
            </td>
            <td className="px-4 py-3 text-ink-muted">{r.description || '—'}</td>
            <td className="px-4 py-3 font-bold">{r._count?.users ?? 0}</td>
            <td className="px-4 py-3 font-bold">{r._count?.permissions ?? 0}</td>
            <td className="px-4 py-3">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${r.isSystem ? 'bg-surface text-ink-muted' : 'bg-mint text-brand-dark'}`}
              >
                {r.isSystem ? 'System' : 'Custom'}
              </span>
            </td>
            <td className="px-4 py-3 text-right space-x-1.5">
              <button
                type="button"
                onClick={() => {
                  setMatrixRoleId(r.id);
                  setMatrixPermIds(
                    new Set((r.permissions || []).map((rp: any) => rp.permissionId)),
                  );
                  setTab('permissions');
                }}
                className="rounded-lg border border-line px-2.5 py-1 font-bold hover:bg-mint"
              >
                Permissions
              </button>
              {!r.isSystem && hasPermission('roles.delete') && (
                <button
                  type="button"
                  onClick={() => void handleDeleteRole(r)}
                  className="rounded-lg border border-rose-200 px-2.5 py-1 font-bold text-[#DB1215] hover:bg-rose-50"
                >
                  Delete
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
