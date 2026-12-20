import React, { useEffect, useMemo, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';
import { useAdminAuth } from '../context/AuthContext';

type TabKey = 'users' | 'roles' | 'permissions';

export const UsersRolesPage: React.FC = () => {
  const { hasPermission, refreshPermissions } = useAdminAuth();
  const [tab, setTab] = useState<TabKey>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [userStats, setUserStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // User Create / Edit Drawer
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [userForm, setUserForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: '',
    roleCode: 'ADMIN',
    password: '',
    isActive: true,
  });

  // User Detail Drawer
  const [detailUser, setDetailUser] = useState<any | null>(null);

  // Role Modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any | null>(null);
  const [roleForm, setRoleForm] = useState({
    code: '',
    name: '',
    description: '',
    duplicateFromRoleId: '',
  });

  // Selected Role for Permissions Matrix
  const [matrixRoleId, setMatrixRoleId] = useState<string>('');
  const [matrixPermIds, setMatrixPermIds] = useState<Set<string>>(new Set());

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (roleFilter) qs.set('roleCode', roleFilter);
      if (statusFilter) qs.set('isActive', statusFilter);

      const [uRes, rRes, pRes] = await Promise.all([
        ecommerceAdminApi.getAdminUsers(qs.toString()),
        ecommerceAdminApi.getRoles(),
        ecommerceAdminApi.getPermissions(),
      ]);

      setUsers(uRes.data || []);
      const metaStats = (uRes.meta as any)?.stats;
      if (metaStats) setUserStats(metaStats);

      const fetchedRoles = rRes.data || [];
      setRoles(fetchedRoles);
      setPermissions(pRes.data || []);

      if (!matrixRoleId && fetchedRoles.length > 0) {
        const firstEditable = fetchedRoles.find((r: any) => r.code !== 'SUPER_ADMIN') || fetchedRoles[0];
        setMatrixRoleId(firstEditable.id);
        setMatrixPermIds(new Set((firstEditable.permissions || []).map((rp: any) => rp.permissionId)));
      } else if (matrixRoleId) {
        const cur = fetchedRoles.find((r: any) => r.id === matrixRoleId);
        if (cur) setMatrixPermIds(new Set((cur.permissions || []).map((rp: any) => rp.permissionId)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Users & Roles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [roleFilter, statusFilter]);

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, any[]> = {};
    for (const p of permissions) {
      if (!groups[p.module]) groups[p.module] = [];
      groups[p.module].push(p);
    }
    return groups;
  }, [permissions]);

  const openCreateUser = () => {
    setEditingUser(null);
    setUserForm({
      fullName: '',
      email: '',
      phone: '',
      department: '',
      roleCode: roles.find((r) => r.code !== 'SUPER_ADMIN' && r.code !== 'CUSTOMER')?.code || 'ADMIN',
      password: '',
      isActive: true,
    });
    setUserDrawerOpen(true);
  };

  const openEditUser = (u: any) => {
    setEditingUser(u);
    setUserForm({
      fullName: u.fullName || '',
      email: u.email || '',
      phone: u.phone || '',
      department: u.department || '',
      roleCode: u.role?.code || 'ADMIN',
      password: '',
      isActive: Boolean(u.isActive),
    });
    setUserDrawerOpen(true);
  };

  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingUser) {
        await ecommerceAdminApi.updateAdminUser(editingUser.id, {
          fullName: userForm.fullName,
          phone: userForm.phone || null,
          department: userForm.department || null,
          roleCode: userForm.roleCode,
          isActive: userForm.isActive,
        });
        showToast('Admin user updated successfully.');
      } else {
        const res = await ecommerceAdminApi.createAdminUser({
          fullName: userForm.fullName,
          email: userForm.email,
          phone: userForm.phone || null,
          department: userForm.department || null,
          roleCode: userForm.roleCode,
          password: userForm.password || undefined,
          isActive: userForm.isActive,
        });
        const invite = res.data?.invitationToken;
        showToast(
          invite
            ? `User created. Invitation setup token: ${invite}`
            : 'Admin user created successfully.'
        );
      }
      setUserDrawerOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save user.');
    }
  };

  const toggleUserStatus = async (u: any) => {
    try {
      await ecommerceAdminApi.setAdminUserStatus(u.id, !u.isActive);
      showToast(`User ${!u.isActive ? 'activated' : 'deactivated'}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user status.');
    }
  };

  const openUserDetail = async (id: string) => {
    try {
      const res = await ecommerceAdminApi.getAdminUser(id);
      setDetailUser(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user details.');
    }
  };

  const handleRevokeSessions = async (id: string) => {
    try {
      await ecommerceAdminApi.revokeAdminUserSessions(id);
      showToast('All active sessions revoked.');
      await openUserDetail(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke sessions.');
    }
  };

  const handleResetPassword = async (id: string) => {
    try {
      const res = await ecommerceAdminApi.resetAdminUserPassword(id);
      showToast(`Password reset token generated (expires in ${res.data.expiresInMinutes}m).`);
      await openUserDetail(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initiate password reset.');
    }
  };

  const saveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRole) {
        await ecommerceAdminApi.updateRole(editingRole.id, {
          name: roleForm.name,
          description: roleForm.description,
        });
        showToast('Role updated.');
      } else {
        await ecommerceAdminApi.createRole({
          code: roleForm.code.toUpperCase().replace(/\s+/g, '_'),
          name: roleForm.name,
          description: roleForm.description,
          duplicateFromRoleId: roleForm.duplicateFromRoleId || null,
        });
        showToast('Custom role created.');
      }
      setRoleModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role.');
    }
  };

  const handleDeleteRole = async (r: any) => {
    if (!window.confirm(`Delete custom role "${r.name}"?`)) return;
    try {
      await ecommerceAdminApi.deleteRole(r.id);
      showToast('Custom role deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete role.');
    }
  };

  const savePermissionsMatrix = async () => {
    if (!matrixRoleId) return;
    try {
      await ecommerceAdminApi.assignRolePermissions(matrixRoleId, Array.from(matrixPermIds));
      showToast('Role permissions saved.');
      await Promise.all([loadAll(), refreshPermissions()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role permissions.');
    }
  };

  const selectedMatrixRole = roles.find((r) => r.id === matrixRoleId);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Users & Roles (RBAC)</h1>
          <p className="text-xs font-medium text-ink-muted">
            Manage admin team accounts, custom roles, granular permissions, sessions, and audit logs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasPermission('roles.create') && (
            <button
              type="button"
              onClick={() => {
                setEditingRole(null);
                setRoleForm({ code: '', name: '', description: '', duplicateFromRoleId: '' });
                setRoleModalOpen(true);
              }}
              className="h-10 rounded-xl border border-line bg-white px-4 text-xs font-bold text-ink hover:bg-mint"
            >
              + Add Role
            </button>
          )}
          {hasPermission('users.create') && (
            <button
              type="button"
              onClick={openCreateUser}
              className="h-10 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark"
            >
              + Add Admin User
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Admin Users', value: userStats.total, bg: 'bg-mint', text: 'text-brand-dark' },
          { label: 'Active Users', value: userStats.active, bg: 'bg-[#E7F8EA]', text: 'text-[#16A34A]' },
          { label: 'Inactive Users', value: userStats.inactive, bg: 'bg-[#FFE4D4]', text: 'text-berry' },
          { label: 'Total Roles', value: roles.length, bg: 'bg-[#CECAF5]/40', text: 'text-ink' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <p className="text-xs font-bold text-ink-muted">{card.label}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className={`text-2xl font-extrabold ${card.text}`}>{card.value}</span>
              <span className={`rounded-xl px-2.5 py-1 text-[10px] font-bold ${card.bg} ${card.text}`}>Live</span>
            </div>
          </div>
        ))}
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-mint px-4 py-3 text-xs font-bold text-brand-dark">
          {toast}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#DB1215]">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-line">
        {(['users', 'roles', 'permissions'] as TabKey[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2.5 text-xs font-extrabold capitalize transition-colors ${
              tab === t
                ? 'border-brand text-brand-dark'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab 1: Users */}
      {tab === 'users' && (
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
              {roles.filter((r) => r.code !== 'CUSTOMER').map((r) => (
                <option key={r.id} value={r.code}>{r.name}</option>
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
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-ink-muted">Loading admin users...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-ink-muted">No admin users match your filters.</td></tr>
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
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-[#DB1215]'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('en-IN') : 'Never'}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <button type="button" onClick={() => void openUserDetail(u.id)} className="rounded-lg border border-line px-2.5 py-1 font-bold hover:bg-mint">
                          View
                        </button>
                        {hasPermission('users.update') && (
                          <button type="button" onClick={() => openEditUser(u)} className="rounded-lg border border-line px-2.5 py-1 font-bold hover:bg-mint">
                            Edit
                          </button>
                        )}
                        {hasPermission('users.deactivate') && (
                          <button type="button" onClick={() => void toggleUserStatus(u)} className="rounded-lg border border-rose-200 px-2.5 py-1 font-bold text-[#DB1215] hover:bg-rose-50">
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
      )}

      {/* Tab 2: Roles */}
      {tab === 'roles' && (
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
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${r.isSystem ? 'bg-surface text-ink-muted' : 'bg-mint text-brand-dark'}`}>
                      {r.isSystem ? 'System' : 'Custom'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMatrixRoleId(r.id);
                        setMatrixPermIds(new Set((r.permissions || []).map((rp: any) => rp.permissionId)));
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
      )}

      {/* Tab 3: Permission Matrix */}
      {tab === 'permissions' && (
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
                  <option key={r.id} value={r.id}>{r.name} ({r.code})</option>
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
                    const disabled = selectedMatrixRole?.code === 'SUPER_ADMIN' || !hasPermission('permissions.manage');
                    return (
                      <label key={p.id} className="flex cursor-pointer items-center justify-between text-xs">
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
      )}

      {/* Create/Edit User Drawer */}
      {userDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-extrabold text-ink">
                {editingUser ? 'Edit Admin User' : 'Create Admin User'}
              </h2>
              <button type="button" onClick={() => setUserDrawerOpen(false)} className="text-xs font-bold text-ink-muted">
                Close
              </button>
            </div>
            <form onSubmit={saveUser} className="mt-4 space-y-3 text-xs">
              <input required placeholder="Full Name" value={userForm.fullName} onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold" />
              <input required type="email" disabled={Boolean(editingUser)} placeholder="Admin Email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold disabled:opacity-60" />
              <input placeholder="Mobile Number" value={userForm.phone} onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold" />
              <input placeholder="Department / Team (optional)" value={userForm.department} onChange={(e) => setUserForm({ ...userForm, department: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold" />
              <select value={userForm.roleCode} onChange={(e) => setUserForm({ ...userForm, roleCode: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-bold">
                {roles.filter((r) => r.code !== 'CUSTOMER').map((r) => (
                  <option key={r.id} value={r.code}>{r.name} ({r.code})</option>
                ))}
              </select>
              {!editingUser && (
                <input type="password" placeholder="Initial Password (leave blank to generate invite token)" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold" />
              )}
              <button type="submit" className="w-full rounded-xl bg-brand py-3 font-extrabold text-white hover:bg-brand-dark">
                {editingUser ? 'Save Changes' : 'Create Admin User'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* User Detail Drawer */}
      {detailUser && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-extrabold text-ink">{detailUser.fullName}</h2>
              <button type="button" onClick={() => setDetailUser(null)} className="font-bold text-ink-muted">Close</button>
            </div>
            <div className="rounded-xl bg-surface p-3 space-y-1">
              <p>Email: <span className="font-bold">{detailUser.email}</span></p>
              <p>Role: <span className="font-bold text-brand-dark">{detailUser.role?.name}</span></p>
              <p>Status: <span className="font-bold">{detailUser.isActive ? 'Active' : 'Inactive'}</span></p>
              <p>Active Sessions: <span className="font-bold">{detailUser.sessions?.length || 0}</span></p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => void handleResetPassword(detailUser.id)} className="flex-1 rounded-xl border border-line py-2 font-bold hover:bg-mint">
                Reset Password
              </button>
              <button type="button" onClick={() => void handleRevokeSessions(detailUser.id)} className="flex-1 rounded-xl border border-rose-200 py-2 font-bold text-[#DB1215] hover:bg-rose-50">
                Revoke Sessions
              </button>
            </div>
            <div>
              <p className="mb-1.5 font-bold text-ink">Effective Permissions ({detailUser.effectivePermissions?.length || 0})</p>
              <div className="flex flex-wrap gap-1">
                {(detailUser.effectivePermissions || []).map((perm: string) => (
                  <span key={perm} className="rounded bg-mint px-2 py-0.5 font-mono text-[10px] text-brand-dark">{perm}</span>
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
                      <p className="text-[10px] text-ink-muted">{new Date(a.createdAt).toLocaleString('en-IN')}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Role Modal */}
      {roleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={saveRole} className="w-full max-w-md rounded-2xl bg-white p-6 space-y-3 shadow-2xl text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-ink">Create Custom Role</h3>
              <button type="button" onClick={() => setRoleModalOpen(false)} className="font-bold text-ink-muted">Close</button>
            </div>
            <input required placeholder="Role Code (e.g. CONTENT_MANAGER)" value={roleForm.code} onChange={(e) => setRoleForm({ ...roleForm, code: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono font-bold uppercase" />
            <input required placeholder="Role Name" value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold" />
            <input placeholder="Description" value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold" />
            <select value={roleForm.duplicateFromRoleId} onChange={(e) => setRoleForm({ ...roleForm, duplicateFromRoleId: e.target.value })} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold">
              <option value="">Duplicate permissions from (optional)</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <button type="submit" className="w-full rounded-xl bg-brand py-2.5 font-extrabold text-white hover:bg-brand-dark">
              Create Role
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
