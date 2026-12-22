import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { profileApi } from '@/features/profile/api/profile.api';
import { useAdminAuth } from '@/features/auth/context/AuthContext';

type ProfileTab = 'personal' | 'security' | 'activity' | 'notifications' | 'sessions';

export const ProfilePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshPermissions } = useAdminAuth();
  const initialTab = (searchParams.get('tab') as ProfileTab) || 'personal';
  const [tab, setTab] = useState<ProfileTab>(initialTab);

  const [profile, setProfile] = useState<any | null>(null);
  const [activity, setActivity] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    designation: '',
    department: '',
    preferredLanguage: 'en',
    timeZone: 'Asia/Kolkata',
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    revokeOtherSessions: true,
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, actRes, prefRes, sessRes] = await Promise.all([
        profileApi.getMe(),
        profileApi.getMyActivity(),
        profileApi.getMyNotifPrefs(),
        profileApi.getMySessions(),
      ]);
      const me = meRes.data;
      setProfile(me);
      setForm({
        fullName: me.fullName || '',
        phone: me.phone || '',
        designation: me.designation || '',
        department: me.department || '',
        preferredLanguage: me.preferredLanguage || 'en',
        timeZone: me.timeZone || 'Asia/Kolkata',
      });
      setActivity(actRes.data || []);
      setNotifPrefs(prefRes.data || {});
      setSessions(sessRes.data || []);
      setDirty(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  useEffect(() => {
    const t = searchParams.get('tab') as ProfileTab | null;
    if (t && ['personal', 'security', 'activity', 'notifications', 'sessions'].includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const switchTab = (next: ProfileTab) => {
    if (dirty && !window.confirm('You have unsaved profile changes. Discard them?')) return;
    setDirty(false);
    setTab(next);
    setSearchParams({ tab: next });
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await profileApi.uploadMyAvatar(file);
      setProfile(res.data);
      showToast('Profile avatar updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Avatar upload failed.');
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await profileApi.updateMyProfile(form);
      setProfile(res.data);
      setDirty(false);
      await refreshPermissions();
      showToast('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    }
  };

  const passwordStrength = (pw: string) => {
    if (pw.length >= 10 && /[A-Z]/.test(pw) && /[0-9]/.test(pw))
      return { label: 'Strong', color: 'text-emerald-700' };
    if (pw.length >= 6) return { label: 'Medium', color: 'text-amber-700' };
    return { label: 'Weak', color: 'text-[#DB1215]' };
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    try {
      await profileApi.changeMyPassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
        revokeOtherSessions: pwForm.revokeOtherSessions,
      });
      setPwForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        revokeOtherSessions: true,
      });
      showToast('Password updated successfully.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password update failed.');
    }
  };

  const togglePref = async (key: string) => {
    const next = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(next);
    try {
      await profileApi.updateMyNotifPrefs(next);
      showToast('Notification preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save preferences.');
    }
  };

  const revokeSession = async (id: string) => {
    try {
      await profileApi.revokeMySession(id);
      showToast('Session revoked.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke session.');
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl border border-line bg-white p-6" />;
  }

  const strength = passwordStrength(pwForm.newPassword);

  return (
    <div className="space-y-5">
      {/* Profile Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-brand-dark text-lg font-extrabold text-white shadow-sm">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              (profile?.fullName || 'A').slice(0, 2).toUpperCase()
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-brand text-2xl font-bold text-ink">{profile?.fullName}</h1>
              <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-bold text-brand-dark">
                {profile?.role?.name || profile?.role?.code}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                {profile?.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-xs font-medium text-ink-muted">
              {profile?.email} · Member since{' '}
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-IN') : '—'}
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-xs font-bold text-ink hover:bg-mint">
          Change Photo
          <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
        </label>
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
      <div className="flex gap-1 overflow-x-auto border-b border-line">
        {(
          [
            ['personal', 'Personal Information'],
            ['security', 'Security'],
            ['activity', 'Activity History'],
            ['notifications', 'Notifications'],
            ['sessions', 'Sessions'],
          ] as [ProfileTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => switchTab(key)}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-xs font-extrabold transition-colors ${
              tab === key
                ? 'border-brand text-brand-dark'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Personal Info */}
      {tab === 'personal' && (
        <form
          onSubmit={saveProfile}
          className="grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:grid-cols-2 text-xs"
        >
          <div>
            <label className="mb-1 block font-bold text-ink">Full Name</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => {
                setForm({ ...form, fullName: e.target.value });
                setDirty(true);
              }}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-ink">Email (Read-Only)</label>
            <input
              disabled
              value={profile?.email || ''}
              className="w-full rounded-xl border border-line bg-[#F2F2F2] px-3 py-2.5 font-semibold text-ink-muted"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-ink">Mobile Number</label>
            <input
              value={form.phone}
              onChange={(e) => {
                setForm({ ...form, phone: e.target.value });
                setDirty(true);
              }}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-ink">Designation</label>
            <input
              value={form.designation}
              onChange={(e) => {
                setForm({ ...form, designation: e.target.value });
                setDirty(true);
              }}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-ink">Department</label>
            <input
              value={form.department}
              onChange={(e) => {
                setForm({ ...form, department: e.target.value });
                setDirty(true);
              }}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-ink">Time Zone</label>
            <select
              value={form.timeZone}
              onChange={(e) => {
                setForm({ ...form, timeZone: e.target.value });
                setDirty(true);
              }}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <div className="flex gap-2 sm:col-span-2 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-brand px-5 py-2.5 font-extrabold text-white hover:bg-brand-dark"
            >
              Save Profile
            </button>
            {dirty && (
              <button
                type="button"
                onClick={() => void loadAll()}
                className="rounded-xl border border-line px-4 py-2.5 font-bold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* Tab 2: Security */}
      {tab === 'security' && (
        <form
          onSubmit={savePassword}
          className="max-w-lg space-y-3 rounded-2xl border border-line bg-white p-5 shadow-2xs text-xs"
        >
          <h2 className="text-base font-extrabold text-ink">Change Password</h2>
          <input
            required
            type="password"
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
          />
          <input
            required
            type="password"
            placeholder="New Password"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
          />
          {pwForm.newPassword && (
            <p className={`text-[11px] font-bold ${strength.color}`}>Strength: {strength.label}</p>
          )}
          <input
            required
            type="password"
            placeholder="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold"
          />
          <label className="flex items-center gap-2 font-semibold text-ink-muted">
            <input
              type="checkbox"
              checked={pwForm.revokeOtherSessions}
              onChange={(e) => setPwForm({ ...pwForm, revokeOtherSessions: e.target.checked })}
              className="accent-brand"
            />
            Log out from other active sessions
          </label>
          <button
            type="submit"
            className="rounded-xl bg-brand px-5 py-2.5 font-extrabold text-white hover:bg-brand-dark"
          >
            Update Password
          </button>
        </form>
      )}

      {/* Tab 3: Activity History */}
      {tab === 'activity' && (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs text-xs space-y-2">
          {activity.length === 0 ? (
            <p className="text-ink-muted">No audit activity recorded yet.</p>
          ) : (
            activity.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3"
              >
                <span className="font-bold text-ink">{a.action}</span>
                <span className="text-ink-muted">
                  {new Date(a.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Notifications */}
      {tab === 'notifications' && (
        <div className="max-w-lg rounded-2xl border border-line bg-white p-5 shadow-2xs text-xs space-y-3">
          {[
            ['emailNotifications', 'Email Notifications'],
            ['inAppNotifications', 'In-App Notifications'],
            ['securityAlerts', 'Security Alerts'],
            ['orderNotifications', 'Order Notifications'],
            ['inventoryAlerts', 'Inventory Alerts'],
            ['marketingNotifications', 'Marketing Notifications'],
          ].map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-line px-3.5 py-2.5"
            >
              <span className="font-bold text-ink">{label}</span>
              <input
                type="checkbox"
                checked={Boolean(notifPrefs[key])}
                onChange={() => void togglePref(key)}
                className="h-4 w-4 accent-brand"
              />
            </label>
          ))}
        </div>
      )}

      {/* Tab 5: Sessions */}
      {tab === 'sessions' && (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs text-xs space-y-2">
          {sessions.length === 0 ? (
            <p className="text-ink-muted">No active sessions found.</p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3"
              >
                <div>
                  <p className="font-bold text-ink">
                    {s.deviceName || 'Web Browser'}{' '}
                    {s.isCurrent && (
                      <span className="ml-1 rounded bg-mint px-2 py-0.5 text-[10px] text-brand-dark">
                        Current
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    IP: {s.ipAddress || '—'} · Signed in:{' '}
                    {new Date(s.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                {!s.isCurrent && (
                  <button
                    type="button"
                    onClick={() => void revokeSession(s.id)}
                    className="rounded-lg border border-rose-200 px-3 py-1 font-bold text-[#DB1215] hover:bg-rose-50"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
