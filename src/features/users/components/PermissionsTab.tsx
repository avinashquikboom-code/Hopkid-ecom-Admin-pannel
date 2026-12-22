import React from 'react';

interface PermissionsTabProps {
  matrixRoleId: string;
  setMatrixRoleId: React.Dispatch<React.SetStateAction<string>>;
  roles: any[];
  setMatrixPermIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  hasPermission: (perm?: string | undefined) => boolean;
  selectedMatrixRole: any;
  savePermissionsMatrix: () => Promise<void>;
  groupedPermissions: Record<string, any[]>;
  matrixPermIds: Set<string>;
}

export const PermissionsTab: React.FC<PermissionsTabProps> = ({
  matrixRoleId,
  setMatrixRoleId,
  roles,
  setMatrixPermIds,
  hasPermission,
  selectedMatrixRole,
  savePermissionsMatrix,
  groupedPermissions,
  matrixPermIds,
}) => (
  <div className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-2xs">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
      <div className="flex items-center gap-3">
        <label className="text-xs font-bold text-ink">Role:</label>
        <select
          value={matrixRoleId}
          onChange={(e) => {
            const id = e.target.value;
            setMatrixRoleId(id);
            const found = roles.find((r) => r.id === id);
            setMatrixPermIds(new Set((found?.permissions || []).map((rp: any) => rp.permissionId)));
          }}
          className="h-10 rounded-xl border border-line bg-surface px-3 text-xs font-bold"
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.code})
            </option>
          ))}
        </select>
      </div>
      {hasPermission('permissions.manage') && selectedMatrixRole?.code !== 'SUPER_ADMIN' && (
        <button
          type="button"
          onClick={() => void savePermissionsMatrix()}
          className="h-10 rounded-xl bg-brand px-5 text-xs font-bold text-white hover:bg-brand-dark"
        >
          Save Permissions
        </button>
      )}
    </div>

    <div className="grid gap-4 md:grid-cols-2">
      {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
        <div key={moduleName} className="rounded-xl border border-line p-4">
          <h3 className="mb-2.5 text-sm font-extrabold text-ink">{moduleName}</h3>
          <div className="space-y-2">
            {perms.map((p) => {
              const checked = selectedMatrixRole?.code === 'SUPER_ADMIN' || matrixPermIds.has(p.id);
              const disabled =
                selectedMatrixRole?.code === 'SUPER_ADMIN' || !hasPermission('permissions.manage');
              return (
                <label
                  key={p.id}
                  className="flex cursor-pointer items-center justify-between text-xs"
                >
                  <span className="font-semibold text-ink-muted">
                    <span className="font-mono text-[11px] text-ink">{p.code}</span>
                    {p.description ? ` — ${p.description}` : ''}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => {
                      const next = new Set(matrixPermIds);
                      if (next.has(p.id)) next.delete(p.id);
                      else next.add(p.id);
                      setMatrixPermIds(next);
                    }}
                    className="h-4 w-4 accent-brand"
                  />
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  </div>
);
