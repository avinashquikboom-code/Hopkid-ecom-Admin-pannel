import React, { useCallback, useEffect, useState } from 'react';
import {
  RiAddLine,
  RiCalendarLine,
  RiCheckLine,
  RiCloseLine,
  RiDownload2Line,
  RiErrorWarningLine,
  RiEyeLine,
  RiFileCopyLine,
  RiFileTextLine,
  RiLoader4Line,
  RiMailSendLine,
  RiNotification3Line,
  RiRefreshLine,
  RiSearchLine,
  RiSendPlaneLine,
  RiStopCircleLine,
} from '@remixicon/react';
import { notificationsApi } from '../api/notifications.api';
import { notificationTemplatesApi } from '../api/notification-templates.api';
import { saveFile } from '@/shared/lib/download';

const CHANNELS = ['EMAIL', 'PUSH', 'BOTH'] as const;

const AUDIENCES = [
  { value: 'ALL_ELIGIBLE', label: 'All Eligible Customers' },
  { value: 'NEW_CUSTOMERS', label: 'New Customers (30d)' },
  { value: 'REPEAT_CUSTOMERS', label: 'Repeat Customers' },
  { value: 'WITH_ORDERS', label: 'Customers with Qualifying Orders' },
  { value: 'INACTIVE_CUSTOMERS', label: 'Inactive Customers' },
];

const TEMPLATE_CATEGORIES = [
  'ORDER_CONFIRMATION',
  'ORDER_SHIPPED',
  'ORDER_DELIVERED',
  'ORDER_CANCELLED',
  'PAYMENT_CONFIRMATION',
  'WELCOME_EMAIL',
  'PROMOTIONAL',
  'FESTIVAL_OFFER',
  'NEW_COLLECTION',
  'GENERAL_PUSH',
];

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'border-slate-200 bg-slate-100 text-slate-700',
  SCHEDULED: 'border-sky-200 bg-sky-50 text-sky-700',
  PROCESSING: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  SENT: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  PARTIALLY_FAILED: 'border-amber-200 bg-amber-50 text-amber-700',
  FAILED: 'border-rose-200 bg-rose-50 text-rose-700',
  CANCELLED: 'border-zinc-200 bg-zinc-100 text-zinc-600',
};

export const MarketingNotificationsPage: React.FC = () => {
  const [view, setView] = useState<'NOTIFICATIONS' | 'TEMPLATES'>('NOTIFICATIONS');
  const [stats, setStats] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  // Create Notification Drawer
  const [createOpen, setCreateOpen] = useState(false);
  const [nName, setNName] = useState('');
  const nDesc = '';
  const [nChannel, setNChannel] = useState<(typeof CHANNELS)[number]>('EMAIL');
  const [nAudience, setNAudience] = useState('ALL_ELIGIBLE');
  const [nTemplateId, setNTemplateId] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [pushTitle, setPushTitle] = useState('');
  const [pushBody, setPushBody] = useState('');
  const [pushDeepLink, setPushDeepLink] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Details & Delivery Logs Drawer
  const [detailData, setDetailData] = useState<any | null>(null);
  const [deliveryLogs, setDeliveryLogs] = useState<any[]>([]);

  // Template Drawer
  const [tplOpen, setTplOpen] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplCategory, setTplCategory] = useState('PROMOTIONAL');
  const [tplChannel, setTplChannel] = useState<'EMAIL' | 'PUSH' | 'BOTH'>('EMAIL');
  const [tplSubject, setTplSubject] = useState('');
  const [tplTitle, setTplTitle] = useState('');
  const [tplBody, setTplBody] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [st, list, tpls] = await Promise.all([
        notificationsApi.stats(),
        notificationsApi.list({
          page,
          limit: 20,
          search: search.trim() || undefined,
          channelType: channelFilter || undefined,
          status: statusFilter || undefined,
        }),
        notificationTemplatesApi.list({ limit: 100 }),
      ]);
      setStats(st.data);
      setItems(list.data || []);
      if (list.meta) setMeta(list.meta as any);
      setTemplates(tpls.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [page, search, channelFilter, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const applyTemplate = (tplId: string) => {
    setNTemplateId(tplId);
    const tpl = templates.find((t) => t.id === tplId);
    if (!tpl) return;
    if (tpl.subject) setEmailSubject(tpl.subject);
    if (tpl.title) setPushTitle(tpl.title);
    if (tpl.body) {
      setEmailBody(tpl.body);
      setPushBody(tpl.body);
    }
  };

  const handleCreateAndAction = async (mode: 'DRAFT' | 'SEND' | 'SCHEDULE') => {
    if (!nName.trim()) {
      setError('Notification name is required.');
      return;
    }
    const channels: any[] = [];
    if (nChannel === 'EMAIL' || nChannel === 'BOTH') {
      channels.push({
        channel: 'EMAIL',
        subject: emailSubject.trim() || nName.trim(),
        body:
          emailBody.trim() || 'Hello {{customer_name}}, check out our latest collection on Hopkid!',
        templateId: nTemplateId || null,
      });
    }
    if (nChannel === 'PUSH' || nChannel === 'BOTH') {
      channels.push({
        channel: 'PUSH',
        title: pushTitle.trim() || nName.trim(),
        body: pushBody.trim() || 'New kids fashion arrivals on Hopkid!',
        deepLink: pushDeepLink.trim() || null,
        templateId: nTemplateId || null,
      });
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await notificationsApi.create({
        name: nName.trim(),
        description: nDesc.trim() || null,
        channelType: nChannel,
        audienceType: nAudience,
        scheduledAt:
          mode === 'SCHEDULE' && scheduledAt ? new Date(scheduledAt).toISOString() : null,
        channels,
      });
      const id = created.data.id;
      if (mode === 'SEND') {
        await notificationsApi.send(id);
        showToast('Notification dispatched');
      } else if (mode === 'SCHEDULE') {
        if (!scheduledAt) throw new Error('Select a schedule date & time');
        await notificationsApi.schedule(id, new Date(scheduledAt).toISOString());
        showToast('Notification scheduled');
      } else {
        showToast('Notification saved as draft');
      }
      setCreateOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process notification');
    } finally {
      setSubmitting(false);
    }
  };

  const openDetails = async (id: string) => {
    try {
      const [analytics, logs] = await Promise.all([
        notificationsApi.analytics(id),
        notificationsApi.deliveryLogs(id),
      ]);
      setDetailData(analytics.data);
      setDeliveryLogs(logs.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await notificationTemplatesApi.create({
        name: tplName,
        category: tplCategory,
        channel: tplChannel,
        subject: tplSubject || null,
        title: tplTitle || null,
        body: tplBody,
      });
      setTplOpen(false);
      setTplName('');
      setTplSubject('');
      setTplTitle('');
      setTplBody('');
      await loadData();
      showToast('Template created');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save template');
    }
  };

  const handleExport = async () => {
    try {
      const csv = await notificationsApi.exportCsv({
        search: search.trim() || undefined,
        channelType: channelFilter || undefined,
        status: statusFilter || undefined,
      });
      saveFile(csv, 'hopkid-notifications.csv');
      showToast('Notifications exported');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const handleRowAction = async (
    action: (id: string) => Promise<unknown>,
    id: string,
    doneMessage: string,
  ) => {
    setError(null);
    try {
      await action(id);
      showToast(doneMessage);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update the notification');
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed right-5 top-20 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-lg">
          <RiCheckLine className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            Email & Push Notifications
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Create, schedule and monitor transactional and marketing communications.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setView(view === 'NOTIFICATIONS' ? 'TEMPLATES' : 'NOTIFICATIONS')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink hover:bg-surface"
          >
            <RiFileTextLine className="h-4 w-4 text-brand" />
            <span>
              {view === 'NOTIFICATIONS' ? 'Notification Templates' : 'Back to Notifications'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2.5 font-bold text-ink-muted hover:bg-surface"
          >
            <RiDownload2Line className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2.5 font-bold text-ink-muted hover:bg-surface"
          >
            <RiRefreshLine className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => (view === 'TEMPLATES' ? setTplOpen(true) : setCreateOpen(true))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark"
          >
            <RiAddLine className="h-4 w-4" />
            <span>{view === 'TEMPLATES' ? 'Create Template' : 'Create Notification'}</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {[
          {
            label: 'Total Notifications',
            val: stats?.totalNotifications ?? 0,
            tone: 'text-brand bg-mint',
          },
          { label: 'Sent', val: stats?.sent ?? 0, tone: 'text-emerald-700 bg-emerald-50' },
          { label: 'Delivered', val: stats?.delivered ?? 0, tone: 'text-brand-dark bg-mint' },
          { label: 'Failed', val: stats?.failed ?? 0, tone: 'text-rose-700 bg-rose-50' },
          { label: 'Scheduled', val: stats?.scheduled ?? 0, tone: 'text-sky-700 bg-sky-50' },
          { label: 'Opened', val: stats?.opened ?? 0, tone: 'text-indigo-700 bg-indigo-50' },
          { label: 'Clicked', val: stats?.clicked ?? 0, tone: 'text-amber-700 bg-amber-50' },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${c.tone}`}
            >
              <RiNotification3Line className="h-4 w-4" />
            </span>
            <div className="mt-2 text-xl font-extrabold text-ink">{c.val}</div>
            <div className="text-[11px] font-medium text-ink-muted">{c.label}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {view === 'TEMPLATES' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {templates.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-line bg-white p-5 text-xs shadow-2xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-mint px-2 py-0.5 text-[10px] font-bold text-brand-dark">
                  {t.channel}
                </span>
                <span className="text-[10px] font-bold text-ink-muted">{t.category}</span>
              </div>
              <div className="text-sm font-extrabold text-ink">{t.name}</div>
              {t.subject && <div className="text-ink-muted">Subject: {t.subject}</div>}
              {t.title && <div className="text-ink-muted">Title: {t.title}</div>}
              <p className="line-clamp-2 rounded-xl bg-surface p-2.5 text-ink-muted">{t.body}</p>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs md:grid-cols-12">
            <div className="relative md:col-span-6">
              <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search notification name or description..."
                className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
              >
                <option value="">All Channels</option>
                {CHANNELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
              >
                <option value="">All Statuses</option>
                {Object.keys(STATUS_BADGE).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* History Table */}
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Notification</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Audience</th>
                    <th className="px-4 py-3">Sent / Delivered / Failed</th>
                    <th className="px-4 py-3">Scheduled At</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center">
                        <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
                      </td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                        No notifications created yet. Click "Create Notification" to start.
                      </td>
                    </tr>
                  ) : (
                    items.map((n) => (
                      <tr key={n.id} className="hover:bg-surface">
                        <td className="px-4 py-3">
                          <div className="font-bold text-ink">{n.name}</div>
                          <div className="text-[11px] text-ink-muted">{n.description || '—'}</div>
                        </td>
                        <td className="px-4 py-3 font-bold text-brand-dark">{n.channelType}</td>
                        <td className="px-4 py-3 text-ink-muted">
                          {n.audienceType.replace(/_/g, ' ')}
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          <span className="text-emerald-700">{n.sentCount ?? 0}</span> /{' '}
                          <span className="text-brand-dark">{n.deliveredCount ?? 0}</span> /{' '}
                          <span className="text-rose-600">{n.failedCount ?? 0}</span>
                        </td>
                        <td className="px-4 py-3 text-ink-muted">
                          {n.scheduledAt
                            ? new Date(n.scheduledAt).toLocaleString('en-IN')
                            : 'Immediate'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[n.status] || ''}`}
                          >
                            {n.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              title="View Analytics & Delivery Logs"
                              onClick={() => void openDetails(n.id)}
                              className="rounded-lg border border-line p-1.5 hover:bg-surface"
                            >
                              <RiEyeLine className="h-3.5 w-3.5" />
                            </button>
                            {(n.status === 'DRAFT' || n.status === 'SCHEDULED') && (
                              <button
                                type="button"
                                title="Send Now"
                                onClick={() =>
                                  void handleRowAction(
                                    notificationsApi.send,
                                    n.id,
                                    'Notification dispatched',
                                  )
                                }
                                className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700 hover:bg-emerald-50"
                              >
                                <RiSendPlaneLine className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {n.status === 'SCHEDULED' && (
                              <button
                                type="button"
                                title="Cancel Scheduled"
                                onClick={() =>
                                  void handleRowAction(
                                    notificationsApi.cancel,
                                    n.id,
                                    'Notification cancelled',
                                  )
                                }
                                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                              >
                                <RiStopCircleLine className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              title="Duplicate"
                              onClick={() =>
                                void handleRowAction(
                                  notificationsApi.duplicate,
                                  n.id,
                                  'Notification duplicated',
                                )
                              }
                              className="rounded-lg border border-line p-1.5 hover:bg-surface"
                            >
                              <RiFileCopyLine className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs shadow-2xs">
            <span className="text-ink-muted">
              Page {meta.page} of {meta.totalPages || 1} ({meta.total} notifications)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= (meta.totalPages || 1)}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Create Notification Drawer */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <RiMailSendLine className="h-5 w-5 text-brand" />
                <h2 className="text-base font-extrabold text-ink">Create Notification</h2>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1.5 text-ink-muted"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Campaign Name *</label>
                  <input
                    value={nName}
                    onChange={(e) => setNName(e.target.value)}
                    placeholder="Weekend Sale Alert"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Target Audience</label>
                  <select
                    value={nAudience}
                    onChange={(e) => setNAudience(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                  >
                    {AUDIENCES.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-semibold">Channel *</label>
                <div className="grid grid-cols-3 gap-2">
                  {CHANNELS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNChannel(c)}
                      className={`rounded-xl border py-2.5 font-bold ${
                        nChannel === c
                          ? 'border-brand bg-mint text-brand-dark'
                          : 'border-line text-ink-muted'
                      }`}
                    >
                      {c === 'BOTH' ? 'Email + Push' : c}
                    </button>
                  ))}
                </div>
              </div>

              {templates.length > 0 && (
                <div>
                  <label className="mb-1 block font-semibold">Load from Template</label>
                  <select
                    value={nTemplateId}
                    onChange={(e) => applyTemplate(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                  >
                    <option value="">-- Custom Message --</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.channel})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(nChannel === 'EMAIL' || nChannel === 'BOTH') && (
                <div className="space-y-3 rounded-2xl border border-line p-4">
                  <div className="font-bold text-ink">Email Content</div>
                  <input
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email Subject (supports {{customer_name}})"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                  />
                  <textarea
                    rows={3}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Email message body..."
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                  />
                </div>
              )}

              {(nChannel === 'PUSH' || nChannel === 'BOTH') && (
                <div className="space-y-3 rounded-2xl border border-line p-4">
                  <div className="font-bold text-ink">Push Notification (Firebase FCM)</div>
                  <input
                    value={pushTitle}
                    onChange={(e) => setPushTitle(e.target.value)}
                    placeholder="Notification Title"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                  />
                  <textarea
                    rows={2}
                    value={pushBody}
                    onChange={(e) => setPushBody(e.target.value)}
                    placeholder="Notification Body"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
                  />
                  <input
                    value={pushDeepLink}
                    onChange={(e) => setPushDeepLink(e.target.value)}
                    placeholder="Deep Link (e.g. /shop/new-arrivals)"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block font-semibold">Schedule Date & Time (Optional)</label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3.5 text-xs">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl border border-line px-4 py-2.5 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleCreateAndAction('DRAFT')}
                className="rounded-xl border border-line px-4 py-2.5 font-bold"
              >
                Save Draft
              </button>
              {scheduledAt && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleCreateAndAction('SCHEDULE')}
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-4 py-2.5 font-bold text-white"
                >
                  <RiCalendarLine className="h-4 w-4" /> Schedule
                </button>
              )}
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleCreateAndAction('SEND')}
                className="inline-flex items-center gap-1 rounded-xl bg-brand px-4 py-2.5 font-bold text-white"
              >
                {submitting && <RiLoader4Line className="h-4 w-4 animate-spin" />}
                <span>Send Immediately</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details & Delivery Logs Drawer */}
      {detailData && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-base font-extrabold text-ink">
                {detailData.campaign?.name} — Analytics
              </h2>
              <button
                type="button"
                onClick={() => setDetailData(null)}
                className="rounded-lg p-1.5 text-ink-muted"
              >
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-line p-3">
                  <div className="text-ink-muted">Recipients</div>
                  <div className="text-lg font-extrabold">{detailData.totalRecipients}</div>
                </div>
                <div className="rounded-xl border border-line p-3">
                  <div className="text-ink-muted">Accepted</div>
                  <div className="text-lg font-extrabold text-emerald-700">
                    {detailData.accepted}
                  </div>
                </div>
                <div className="rounded-xl border border-line p-3">
                  <div className="text-ink-muted">Failed</div>
                  <div className="text-lg font-extrabold text-rose-600">{detailData.failed}</div>
                </div>
              </div>
              <div className="font-bold text-ink">Delivery Logs ({deliveryLogs.length})</div>
              {deliveryLogs.length === 0 ? (
                <div className="rounded-xl border border-line p-6 text-center text-ink-muted">
                  No delivery logs recorded yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {deliveryLogs.map((l) => (
                    <div key={l.id} className="rounded-xl border border-line p-3">
                      <div className="flex justify-between font-bold">
                        <span>
                          {l.channel} · {l.status}
                        </span>
                        <span className="text-ink-muted">
                          {new Date(l.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {l.failureReason && (
                        <div className="mt-1 text-rose-600">{l.failureReason}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Template Drawer */}
      {tplOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <form
            onSubmit={handleSaveTemplate}
            className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-lg"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-base font-extrabold text-ink">Create Notification Template</h2>
              <button type="button" onClick={() => setTplOpen(false)}>
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs">
              <input
                required
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Template Name"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={tplCategory}
                  onChange={(e) => setTplCategory(e.target.value)}
                  className="rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                >
                  {TEMPLATE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={tplChannel}
                  onChange={(e) => setTplChannel(e.target.value as any)}
                  className="rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
                >
                  {CHANNELS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <input
                value={tplSubject}
                onChange={(e) => setTplSubject(e.target.value)}
                placeholder="Email Subject"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
              <input
                value={tplTitle}
                onChange={(e) => setTplTitle(e.target.value)}
                placeholder="Push Title"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium"
              />
              <textarea
                required
                rows={4}
                value={tplBody}
                onChange={(e) => setTplBody(e.target.value)}
                placeholder="Body (allowed vars: {{customer_name}}, {{order_id}}, {{order_total}}, {{discount_code}})"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-line px-5 py-3.5 text-xs">
              <button
                type="button"
                onClick={() => setTplOpen(false)}
                className="rounded-xl border border-line px-4 py-2 font-bold"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-brand px-4 py-2 font-bold text-white">
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
