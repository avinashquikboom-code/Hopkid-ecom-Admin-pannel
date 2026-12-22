import React from 'react';

interface UsersTabProps {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  roleFilter: string;
  setRoleFilter: React.Dispatch<React.SetStateAction<string>>;
  roles: any[];
  statusFilter: string;
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;
  loadAll: () => Promise<void>;
  loading: boolean;
  users: any[];
  openUserDetail: (id: string) => Promise<void>;
  hasPermission: (perm?: string | undefined) => boolean;
  openEditUser: (u: any) => void;
  toggleUserStatus: (u: any) => Promise<void>;
}

export const UsersTab: React.FC<UsersTabProps> = ({
  search,
  setSearch,
  roleFilter,
  setRoleFilter,
  roles,
  statusFilter,
  setStatusFilter,
  loadAll,
  loading,
  users,
  openUserDetail,
  hasPermission,
  openEditUser,
  toggleUserStatus,
}) => (
  <div className="space-y-4">
    <div className="flex flex-wrap gap-2">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search name, email, or mobile..."
        className="h-10 min-w-[220px] flex-1 rounded-xl border border-line bg-white px-3 text-xs font-semibold"
      />
      <select
        value={roleFilter}
        onChange={(e) => setRoleFilter(e.target.value)}
        className="h-10 rounded-xl border border-line bg-white px-3 text-xs font-bold"
      >
        <option value="">All Roles</option>
        {roles
          .filter((r) => r.code !== 'CUSTOMER')
          .map((r) => (
            <option key={r.id} value={r.code}>
              {r.name}
            </option>
          ))}
      </select>
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="h-10 rounded-xl border border-line bg-white px-3 text-xs font-bold"
      >
        <option value="">All Status</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </select>
      <button
        type="button"
        onClick={() => void loadAll()}
        className="h-10 rounded-xl bg-brand px-4 text-xs font-bold text-white"
      >
        Search
      </button>
    </div>

    <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-2xs">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-surface text-ink-muted uppercase">
          <tr>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Mobile</th>
            <th className="px-4 py-3">Assigned Role</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Last Login</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                Loading admin users...
              </td>
            </tr>
          ) : users.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                No admin users match your filters.
              </td>
            </tr>
          ) : (
            users.map((u) => (
              <tr key={u.id} className="hover:bg-mint/40">
                <td className="px-4 py-3">
                  <div className="font-bold text-ink">{u.fullName}</div>
                  <div className="text-[11px] text-ink-muted">{u.email}</div>
                </td>
                <td className="px-4 py-3 text-ink-muted">{u.phone || '—'}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-mint px-2.5 py-1 text-[11px] font-bold text-brand-dark">
                    {u.role?.name || u.role?.code}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-[#DB1215]'}`}
                  >
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('en-IN') : 'Never'}
                </td>
                <td className="px-4 py-3 text-right space-x-1.5">
                  <button
                    type="button"
                    onClick={() => void openUserDetail(u.id)}
                    className="rounded-lg border border-line px-2.5 py-1 font-bold hover:bg-mint"
                  >
                    View
                  </button>
                  {hasPermission('users.update') && (
                    <button
                      type="button"
                      onClick={() => openEditUser(u)}
                      className="rounded-lg border border-line px-2.5 py-1 font-bold hover:bg-mint"
                    >
                      Edit
                    </button>
                  )}
                  {hasPermission('users.deactivate') && (
                    <button
                      type="button"
                      onClick={() => void toggleUserStatus(u)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1 font-bold text-[#DB1215] hover:bg-rose-50"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
