import React, { useCallback, useEffect, useState } from 'react';
import {
  RiAddLine,
  RiArchiveLine,
  RiArrowDownLine,
  RiArrowUpLine,
  RiCalendarLine,
  RiCheckLine,
  RiCloseLine,
  RiComputerLine,
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiFileCopyLine,
  RiImageLine,
  RiLayoutGridLine,
  RiListCheck2,
  RiLoader4Line,
  RiPauseCircleLine,
  RiPlayCircleLine,
  RiRefreshLine,
  RiSearchLine,
  RiSmartphoneLine,
  RiTabletLine,
  RiUploadCloud2Line,
} from '@remixicon/react';
import { bannersApi } from '../services/banners.api';

const PLACEMENTS = [
  { value: 'HOME_HERO', label: 'Homepage Hero Slider' },
  { value: 'HOME_PROMO', label: 'Homepage Promotional Banner' },
  { value: 'CATEGORY_BANNER', label: 'Category Banner' },
  { value: 'PRODUCT_LISTING', label: 'Product Listing Banner' },
  { value: 'OFFER_CAMPAIGN', label: 'Offer / Campaign Banner' },
  { value: 'CUSTOM', label: 'Custom Placement' },
];

const REDIRECT_TYPES = [
  { value: 'URL', label: 'Internal Website / App URL' },
  { value: 'CATEGORY', label: 'Category' },
  { value: 'PRODUCT', label: 'Product' },
  { value: 'CAMPAIGN', label: 'Campaign' },
  { value: 'EXTERNAL', label: 'External URL' },
];

const STATUS_TABS = ['ALL', 'PUBLISHED', 'DRAFT', 'SCHEDULED', 'EXPIRED', 'ARCHIVED'] as const;

const STATUS_BADGE: Record<string, string> = {
  PUBLISHED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SCHEDULED: 'border-sky-200 bg-sky-50 text-sky-700',
  DRAFT: 'border-slate-200 bg-slate-100 text-slate-700',
  EXPIRED: 'border-rose-200 bg-rose-50 text-rose-700',
  ARCHIVED: 'border-zinc-200 bg-zinc-100 text-zinc-600',
};

const apiOrigin = () =>
  (import.meta.env.VITE_API_URL || 'https://api.hopkid.hariharibol.com/api/v1').replace(/\/api\/v1\/?$/, '');

const resolveImg = (url?: string | null) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${apiOrigin()}${url}`;
};

export const BannersPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [banners, setBanners] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [statusTab, setStatusTab] = useState<(typeof STATUS_TABS)[number]>('ALL');
  const [viewMode, setViewMode] = useState<'GRID' | 'TABLE'>('GRID');
  const [search, setSearch] = useState('');
  const [placementFilter, setPlacementFilter] = useState('');
  const [channelFilter, setChannelFilter] = useState('');
  const [sortBy, setSortBy] = useState('priority');
  const [page, setPage] = useState(1);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'DESKTOP' | 'TABLET' | 'MOBILE'>('DESKTOP');
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [internalName, setInternalName] = useState('');
  const [placement, setPlacement] = useState('HOME_HERO');
  const [desktopImageUrl, setDesktopImageUrl] = useState('');
  const [tabletImageUrl, setTabletImageUrl] = useState('');
  const [mobileImageUrl, setMobileImageUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [ctaText, setCtaText] = useState('Shop Now');
  const [redirectType, setRedirectType] = useState('URL');
  const [linkUrl, setLinkUrl] = useState('/shop');
  const [priority, setPriority] = useState('10');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [websiteVisible, setWebsiteVisible] = useState(true);
  const [appVisible, setAppVisible] = useState(true);
  const [autoPublish, setAutoPublish] = useState(true);
  const [autoExpire, setAutoExpire] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [st, list] = await Promise.all([
        bannersApi.stats(),
        bannersApi.list({
          page,
          limit: 20,
          status: statusTab === 'ALL' ? undefined : statusTab,
          includeArchived: statusTab === 'ARCHIVED' ? 'true' : undefined,
          search: search.trim() || undefined,
          placement: placementFilter || undefined,
          channel: channelFilter || undefined,
          sortBy,
        }),
      ]);
      setStats(st.data);
      setBanners(list.data || []);
      if (list.meta) setMeta(list.meta as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load banners.');
    } finally {
      setLoading(false);
    }
  }, [page, statusTab, search, placementFilter, channelFilter, sortBy]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setDescription('');
    setInternalName('');
    setPlacement('HOME_HERO');
    setDesktopImageUrl('');
    setTabletImageUrl('');
    setMobileImageUrl('');
    setThumbnailUrl('');
    setCtaText('Shop Now');
    setRedirectType('URL');
    setLinkUrl('/shop');
    setPriority('10');
    setStartsAt('');
    setEndsAt('');
    setWebsiteVisible(true);
    setAppVisible(true);
    setAutoPublish(true);
    setAutoExpire(true);
    setDrawerOpen(true);
  };

  const openEdit = (b: any) => {
    setEditingId(b.id);
    setTitle(b.title || '');
    setSubtitle(b.subtitle || '');
    setDescription(b.description || '');
    setInternalName(b.internalName || '');
    setPlacement(b.placement || 'HOME_HERO');
    setDesktopImageUrl(b.desktopImageUrl || b.imageUrl || '');
    setTabletImageUrl(b.tabletImageUrl || '');
    setMobileImageUrl(b.mobileImageUrl || '');
    setThumbnailUrl(b.thumbnailUrl || '');
    setCtaText(b.ctaText || '');
    setRedirectType(b.redirectType || 'URL');
    setLinkUrl(b.linkUrl || '');
    setPriority(String(b.priority ?? 0));
    setStartsAt(b.startsAt ? new Date(b.startsAt).toISOString().slice(0, 16) : '');
    setEndsAt(b.endsAt ? new Date(b.endsAt).toISOString().slice(0, 16) : '');
    setWebsiteVisible(b.websiteVisible !== false);
    setAppVisible(b.appVisible !== false);
    setAutoPublish(b.autoPublish !== false);
    setAutoExpire(b.autoExpire !== false);
    setDrawerOpen(true);
  };

  const handleUploadSlot = async (slot: 'DESKTOP' | 'TABLET' | 'MOBILE' | 'THUMBNAIL', file?: File) => {
    if (!file) return;
    setUploadingSlot(slot);
    setError(null);
    try {
      const res = await bannersApi.uploadImage(file);
      const url = res.data.url;
      if (slot === 'DESKTOP') setDesktopImageUrl(url);
      if (slot === 'TABLET') setTabletImageUrl(url);
      if (slot === 'MOBILE') setMobileImageUrl(url);
      if (slot === 'THUMBNAIL') setThumbnailUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSave = async (targetStatus: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED') => {
    if (!title.trim()) {
      setError('Banner title is required.');
      return;
    }
    if (!desktopImageUrl && !mobileImageUrl) {
      setError('Upload at least a Desktop or Mobile banner image.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        description: description.trim() || null,
        internalName: internalName.trim() || null,
        imageUrl: desktopImageUrl || mobileImageUrl,
        desktopImageUrl: desktopImageUrl || null,
        tabletImageUrl: tabletImageUrl || null,
        mobileImageUrl: mobileImageUrl || null,
        thumbnailUrl: thumbnailUrl || null,
        ctaText: ctaText.trim() || null,
        redirectType,
        linkUrl: linkUrl.trim() || null,
        placement,
        status: targetStatus,
        priority: Number(priority) || 0,
        startsAt: startsAt ? new Date(startsAt).toISOString() : null,
        endsAt: endsAt ? new Date(endsAt).toISOString() : null,
        websiteVisible,
        appVisible,
        autoPublish,
        autoExpire,
        isActive: targetStatus === 'PUBLISHED',
      };
      if (editingId) {
        await bannersApi.update(editingId, payload);
        showToast('Banner updated');
      } else {
        await bannersApi.create(payload);
        showToast('Banner created');
      }
      setDrawerOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save banner');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= banners.length) return;
    const copy = [...banners];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setBanners(copy);
    try {
      await bannersApi.reorder(copy.map((b) => b.id));
      showToast('Banner order updated');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reorder failed');
    }
  };

  const handleStatusAction = async (id: string, status: string, isActive: boolean) => {
    try {
      await bannersApi.updateStatus(id, { status, isActive });
      await loadData();
      showToast(`Banner updated to ${status}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await bannersApi.duplicate(id);
      await loadData();
      showToast('Banner duplicated');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Duplicate failed');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await bannersApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
      showToast('Banner deleted');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const previewImg =
    previewDevice === 'MOBILE'
      ? mobileImageUrl || desktopImageUrl
      : previewDevice === 'TABLET'
        ? tabletImageUrl || desktopImageUrl
        : desktopImageUrl || mobileImageUrl;

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed right-5 top-20 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-lg">
          <RiCheckLine className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Banners & Sliders</h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Manage responsive promotional banners across Ecommerce Website and Flutter Customer App.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" onClick={() => void loadData()} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink-muted hover:bg-surface">
            <RiRefreshLine className="h-4 w-4" />
            <span>Refresh</span>
          </button>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark">
            <RiAddLine className="h-4 w-4" />
            <span>Create Banner</span>
          </button>
        </div>
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {[
          { label: 'Total Banners', val: stats?.totalBanners ?? 0, tone: 'text-brand bg-mint' },
          { label: 'Active Banners', val: stats?.activeBanners ?? 0, tone: 'text-emerald-700 bg-emerald-50' },
          { label: 'Draft Banners', val: stats?.draftBanners ?? 0, tone: 'text-slate-700 bg-slate-100' },
          { label: 'Scheduled', val: stats?.scheduledBanners ?? 0, tone: 'text-sky-700 bg-sky-50' },
          { label: 'Expired', val: stats?.expiredBanners ?? 0, tone: 'text-rose-700 bg-rose-50' },
          { label: 'Website Published', val: stats?.websitePublished ?? 0, tone: 'text-indigo-700 bg-indigo-50' },
          { label: 'App Published', val: stats?.appPublished ?? 0, tone: 'text-brand-dark bg-mint' },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <span className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${c.tone}`}>
              <RiImageLine className="h-4 w-4" />
            </span>
            <div className="mt-2 text-xl font-extrabold text-ink">{c.val}</div>
            <div className="text-[11px] font-medium text-ink-muted">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Status Tabs & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white p-2 shadow-2xs">
        <div className="flex gap-1 overflow-x-auto">
          {STATUS_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setStatusTab(t);
                setPage(1);
              }}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold ${
                statusTab === t ? 'bg-brand text-white' : 'text-ink-muted hover:bg-surface'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={() => setViewMode('GRID')} className={`rounded-lg p-2 ${viewMode === 'GRID' ? 'bg-mint text-brand-dark' : 'text-ink-muted'}`}><RiLayoutGridLine className="h-4 w-4" /></button>
          <button type="button" onClick={() => setViewMode('TABLE')} className={`rounded-lg p-2 ${viewMode === 'TABLE' ? 'bg-mint text-brand-dark' : 'text-ink-muted'}`}><RiListCheck2 className="h-4 w-4" /></button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs md:grid-cols-12">
        <div className="relative md:col-span-4">
          <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search banner title or internal name..."
            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
          />
        </div>
        <div className="md:col-span-3">
          <select value={placementFilter} onChange={(e) => setPlacementFilter(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium">
            <option value="">All Placements</option>
            {PLACEMENTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
        <div className="md:col-span-3">
          <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium">
            <option value="">All Channels</option>
            <option value="WEBSITE">Ecommerce Website</option>
            <option value="APP">Flutter Customer App</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium">
            <option value="priority">Sort: Priority</option>
            <option value="createdAt">Sort: Newest</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-line bg-white p-12 text-center">
          <RiLoader4Line className="mx-auto h-6 w-6 animate-spin text-brand" />
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-12 text-center text-xs text-ink-muted">
          No banners found. Click "Create Banner" to publish a hero or promotional banner.
        </div>
      ) : viewMode === 'GRID' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {banners.map((b, idx) => (
            <div key={b.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
              <div className="relative h-40 bg-surface">
                <img src={resolveImg(b.desktopImageUrl || b.imageUrl)} alt={b.title} className="h-full w-full object-cover" />
                <span className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-xs ${STATUS_BADGE[b.status] || ''}`}>
                  {b.status}
                </span>
              </div>
              <div className="p-4 text-xs space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-ink">{b.title}</div>
                    <div className="text-[11px] text-ink-muted">{b.subtitle || b.placement}</div>
                  </div>
                  <span className="rounded-lg bg-mint px-2 py-0.5 text-[10px] font-bold text-brand-dark">
                    P:{b.priority}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                  {b.websiteVisible && <span className="rounded bg-slate-100 px-2 py-0.5 text-ink">Website</span>}
                  {b.appVisible && <span className="rounded bg-slate-100 px-2 py-0.5 text-ink">Flutter App</span>}
                  {b.mobileImageUrl && <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">Mobile Asset</span>}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-line">
                  <div className="flex gap-1">
                    <button type="button" onClick={() => void handleMove(idx, -1)} disabled={idx === 0} title="Move Up" className="rounded-lg border border-line p-1.5 disabled:opacity-30"><RiArrowUpLine className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => void handleMove(idx, 1)} disabled={idx === banners.length - 1} title="Move Down" className="rounded-lg border border-line p-1.5 disabled:opacity-30"><RiArrowDownLine className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => openEdit(b)} title="Edit / Preview" className="rounded-lg border border-line p-1.5 hover:bg-surface"><RiEditLine className="h-3.5 w-3.5" /></button>
                    {b.status === 'PUBLISHED' ? (
                      <button type="button" onClick={() => void handleStatusAction(b.id, 'DRAFT', false)} title="Deactivate" className="rounded-lg border border-amber-200 p-1.5 text-amber-700"><RiPauseCircleLine className="h-3.5 w-3.5" /></button>
                    ) : (
                      <button type="button" onClick={() => void handleStatusAction(b.id, 'PUBLISHED', true)} title="Publish" className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700"><RiPlayCircleLine className="h-3.5 w-3.5" /></button>
                    )}
                    <button type="button" onClick={() => void handleDuplicate(b.id)} title="Duplicate" className="rounded-lg border border-line p-1.5"><RiFileCopyLine className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => void handleStatusAction(b.id, 'ARCHIVED', false)} title="Archive" className="rounded-lg border border-line p-1.5"><RiArchiveLine className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => setDeleteTarget(b)} title="Delete" className="rounded-lg border border-rose-200 p-1.5 text-rose-600"><RiDeleteBinLine className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Banner</th>
                  <th className="px-4 py-3">Placement</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {banners.map((b) => (
                  <tr key={b.id} className="hover:bg-surface">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={resolveImg(b.desktopImageUrl || b.imageUrl)} alt="" className="h-10 w-16 rounded-lg border border-line object-cover" />
                        <div>
                          <div className="font-bold text-ink">{b.title}</div>
                          <div className="text-[11px] text-ink-muted">{b.subtitle || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{b.placement}</td>
                    <td className="px-4 py-3 text-ink-muted">{[b.websiteVisible && 'Website', b.appVisible && 'App'].filter(Boolean).join(', ')}</td>
                    <td className="px-4 py-3 font-bold">{b.priority}</td>
                    <td className="px-4 py-3"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[b.status] || ''}`}>{b.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => openEdit(b)} className="rounded-lg border border-line p-1.5"><RiEditLine className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => setDeleteTarget(b)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600"><RiDeleteBinLine className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs shadow-2xs">
        <span className="text-ink-muted">Page {meta.page} of {meta.totalPages || 1} ({meta.total} banners)</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Prev</button>
          <button type="button" disabled={page >= (meta.totalPages || 1)} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">Next</button>
        </div>
      </div>

      {/* Create / Edit Banner Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-[820px]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-base font-extrabold text-ink">{editingId ? 'Edit Banner' : 'Create Banner'}</h2>
              <button type="button" onClick={() => setDrawerOpen(false)}><RiCloseLine className="h-5 w-5" /></button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              {/* A. Basic Info */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">A. Basic Information</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Banner Title *</label>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Festive Kids Wear" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Subtitle / Tagline</label>
                    <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Up to 40% Off New Arrivals" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Internal Name</label>
                    <input value={internalName} onChange={(e) => setInternalName(e.target.value)} placeholder="festive_hero_2026" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Placement</label>
                    <select value={placement} onChange={(e) => setPlacement(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium">
                      {PLACEMENTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                  </div>
                </div>
                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Banner description..." className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
              </div>

              {/* B. Image Upload */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">B. Responsive Banner Images (JPG, PNG, WebP)</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { slot: 'DESKTOP' as const, label: 'Desktop Banner * (1920x640)', url: desktopImageUrl, clear: () => setDesktopImageUrl('') },
                    { slot: 'MOBILE' as const, label: 'Mobile Banner * (800x800)', url: mobileImageUrl, clear: () => setMobileImageUrl('') },
                    { slot: 'TABLET' as const, label: 'Tablet Banner (Optional)', url: tabletImageUrl, clear: () => setTabletImageUrl('') },
                    { slot: 'THUMBNAIL' as const, label: 'Thumbnail Preview (Optional)', url: thumbnailUrl, clear: () => setThumbnailUrl('') },
                  ].map((s) => (
                    <div key={s.slot} className="rounded-xl border border-dashed border-[#D4D4D8] bg-surface p-3">
                      <div className="mb-1.5 flex items-center justify-between font-bold text-ink">
                        <span>{s.label}</span>
                        {s.url && <button type="button" onClick={s.clear} className="text-rose-600">Remove</button>}
                      </div>
                      {s.url ? (
                        <img src={resolveImg(s.url)} alt="" className="h-24 w-full rounded-lg object-cover" />
                      ) : (
                        <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 text-ink-muted">
                          {uploadingSlot === s.slot ? <RiLoader4Line className="h-5 w-5 animate-spin text-brand" /> : <RiUploadCloud2Line className="h-5 w-5 text-brand" />}
                          <span>{uploadingSlot === s.slot ? 'Uploading...' : 'Click to upload image'}</span>
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void handleUploadSlot(s.slot, e.target.files?.[0])} />
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* C & D. Redirect, Schedule & Visibility */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">C. Redirect, Schedule & Visibility</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Redirect Type</label>
                    <select value={redirectType} onChange={(e) => setRedirectType(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium">
                      {REDIRECT_TYPES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Redirect URL</label>
                    <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="/shop" className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">CTA Label</label>
                    <input value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="Shop Now" className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Start Date & Time</label>
                    <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">End Date & Time</label>
                    <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Display Priority</label>
                    <input type="number" min={0} value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 font-bold"><input type="checkbox" checked={websiteVisible} onChange={(e) => setWebsiteVisible(e.target.checked)} className="h-4 w-4 accent-brand" /><span>Ecommerce Website</span></label>
                  <label className="inline-flex items-center gap-2 font-bold"><input type="checkbox" checked={appVisible} onChange={(e) => setAppVisible(e.target.checked)} className="h-4 w-4 accent-brand" /><span>Flutter Customer App</span></label>
                  <label className="inline-flex items-center gap-2 font-semibold"><input type="checkbox" checked={autoPublish} onChange={(e) => setAutoPublish(e.target.checked)} className="h-4 w-4 accent-brand" /><span>Auto Publish</span></label>
                  <label className="inline-flex items-center gap-2 font-semibold"><input type="checkbox" checked={autoExpire} onChange={(e) => setAutoExpire(e.target.checked)} className="h-4 w-4 accent-brand" /><span>Auto Expire</span></label>
                </div>
              </div>

              {/* Live Preview */}
              <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-extrabold text-ink"><RiEyeLine className="h-4 w-4 text-brand" /><span>Live Preview</span></div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setPreviewDevice('DESKTOP')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${previewDevice === 'DESKTOP' ? 'bg-brand text-white' : 'bg-white text-ink-muted'}`}><RiComputerLine className="h-3.5 w-3.5" />Desktop</button>
                    <button type="button" onClick={() => setPreviewDevice('TABLET')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${previewDevice === 'TABLET' ? 'bg-brand text-white' : 'bg-white text-ink-muted'}`}><RiTabletLine className="h-3.5 w-3.5" />Tablet</button>
                    <button type="button" onClick={() => setPreviewDevice('MOBILE')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${previewDevice === 'MOBILE' ? 'bg-brand text-white' : 'bg-white text-ink-muted'}`}><RiSmartphoneLine className="h-3.5 w-3.5" />Mobile</button>
                  </div>
                </div>
                <div className={`mx-auto overflow-hidden rounded-xl border border-line bg-white p-3 ${previewDevice === 'MOBILE' ? 'max-w-xs' : previewDevice === 'TABLET' ? 'max-w-md' : 'w-full'}`}>
                  {previewImg ? <img src={resolveImg(previewImg)} alt="" className="h-36 w-full rounded-lg object-cover" /> : <div className="flex h-28 items-center justify-center rounded-lg bg-[#F4F4F5] text-ink-muted">Upload an image to preview</div>}
                  <div className="mt-2 font-extrabold text-ink">{title || 'Banner Title'}</div>
                  <div className="text-[11px] text-ink-muted">{subtitle || 'Banner subtitle'}</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3.5 text-xs">
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl border border-line px-4 py-2.5 font-bold">Cancel</button>
              <button type="button" disabled={saving} onClick={() => void handleSave('DRAFT')} className="rounded-xl border border-line px-4 py-2.5 font-bold">Save as Draft</button>
              {startsAt && (
                <button type="button" disabled={saving} onClick={() => void handleSave('SCHEDULED')} className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-4 py-2.5 font-bold text-white"><RiCalendarLine className="h-4 w-4" />Schedule</button>
              )}
              <button type="button" disabled={saving} onClick={() => void handleSave('PUBLISHED')} className="inline-flex items-center gap-1 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark">
                {saving && <RiLoader4Line className="h-4 w-4 animate-spin" />}
                <span>Publish Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 text-xs shadow-2xl">
            <h3 className="text-base font-extrabold text-ink">Delete Banner?</h3>
            <p className="text-ink-muted">Are you sure you want to delete <span className="font-bold text-ink">{deleteTarget.title}</span>? This cannot be undone.</p>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="flex-1 rounded-xl border border-line py-2 font-bold">Cancel</button>
              <button type="button" onClick={() => void handleConfirmDelete()} className="flex-1 rounded-xl bg-rose-600 py-2 font-bold text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
