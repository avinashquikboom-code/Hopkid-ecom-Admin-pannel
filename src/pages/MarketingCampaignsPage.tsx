import React, { useCallback, useEffect, useState } from 'react';
import {
  RiAddLine,
  RiArchiveLine,
  RiCalendarLine,
  RiCheckLine,
  RiCloseLine,
  RiComputerLine,
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiFileCopyLine,
  RiLayoutGridLine,
  RiListCheck2,
  RiLoader4Line,
  RiMegaphoneLine,
  RiPauseCircleLine,
  RiPlayCircleLine,
  RiRefreshLine,
  RiSearchLine,
  RiSmartphoneLine,
  RiUploadCloud2Line,
} from '@remixicon/react';
import { campaignsApi } from '../services/campaigns.api';

const CAMPAIGN_TYPES = [
  { value: 'HOMEPAGE_BANNER', label: 'Homepage Banner' },
  { value: 'PROMOTIONAL', label: 'Promotional Campaign' },
  { value: 'SEASONAL', label: 'Seasonal Campaign' },
  { value: 'FESTIVAL', label: 'Festival Campaign' },
  { value: 'PRODUCT_PROMOTION', label: 'Product Promotion' },
  { value: 'CATEGORY_PROMOTION', label: 'Category Promotion' },
  { value: 'COLLECTION_PROMOTION', label: 'Collection Promotion' },
];

const DESTINATION_TYPES = [
  { value: 'WEBSITE_URL', label: 'Website URL' },
  { value: 'INTERNAL_WEBSITE_PAGE', label: 'Internal Website Page' },
  { value: 'FLUTTER_APP_SCREEN', label: 'Flutter App Screen' },
  { value: 'PRODUCT', label: 'Product' },
  { value: 'CATEGORY', label: 'Category' },
  { value: 'COLLECTION', label: 'Collection' },
];

const AUDIENCE_TYPES = [
  { value: 'ALL_CUSTOMERS', label: 'All Customers' },
  { value: 'NEW_CUSTOMERS', label: 'New Customers' },
  { value: 'EXISTING_CUSTOMERS', label: 'Existing Customers' },
  { value: 'REPEAT_CUSTOMERS', label: 'Repeat Customers' },
  { value: 'INACTIVE_CUSTOMERS', label: 'Inactive Customers' },
  { value: 'PREVIOUS_PURCHASERS', label: 'Customers with Previous Purchases' },
];

const STATUS_TABS = ['ALL', 'DRAFT', 'SCHEDULED', 'ACTIVE', 'PAUSED', 'EXPIRED', 'ARCHIVED'] as const;

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SCHEDULED: 'border-sky-200 bg-sky-50 text-sky-700',
  DRAFT: 'border-slate-200 bg-slate-100 text-slate-700',
  PAUSED: 'border-amber-200 bg-amber-50 text-amber-700',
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

export const MarketingCampaignsPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [statusTab, setStatusTab] = useState<(typeof STATUS_TABS)[number]>('ALL');
  const [viewMode, setViewMode] = useState<'TABLE' | 'GRID'>('TABLE');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [platformFilter, setPlatformFilter] = useState('');
  const [page, setPage] = useState(1);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'DESKTOP' | 'MOBILE' | 'APP'>('DESKTOP');
  const [saving, setSaving] = useState(false);
  const [uploadingDevice, setUploadingDevice] = useState<'DESKTOP' | 'MOBILE' | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [campaignCode, setCampaignCode] = useState('');
  const [campaignType, setCampaignType] = useState('PROMOTIONAL');
  const [destinationType, setDestinationType] = useState('WEBSITE_URL');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [internalRoute, setInternalRoute] = useState('');
  const [platforms, setPlatforms] = useState<string[]>(['BOTH']);
  const [audienceType, setAudienceType] = useState('ALL_CUSTOMERS');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [priority, setPriority] = useState('10');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [isFeatured, setIsFeatured] = useState(false);
  const [desktopAsset, setDesktopAsset] = useState<any | null>(null);
  const [mobileAsset, setMobileAsset] = useState<any | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [st, list] = await Promise.all([
        campaignsApi.stats(),
        campaignsApi.list({
          page,
          limit: 20,
          status: statusTab === 'ALL' ? undefined : statusTab,
          includeArchived: statusTab === 'ARCHIVED' ? 'true' : undefined,
          search: search.trim() || undefined,
          campaignType: typeFilter || undefined,
          platform: platformFilter || undefined,
        }),
      ]);
      setStats(st.data);
      setCampaigns(list.data || []);
      if (list.meta) setMeta(list.meta as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load marketing campaigns.');
    } finally {
      setLoading(false);
    }
  }, [page, statusTab, search, typeFilter, platformFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateDrawer = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setCampaignCode('');
    setCampaignType('PROMOTIONAL');
    setDestinationType('WEBSITE_URL');
    setDestinationUrl('');
    setInternalRoute('');
    setPlatforms(['BOTH']);
    setAudienceType('ALL_CUSTOMERS');
    setStartAt('');
    setEndAt('');
    setTimezone('Asia/Kolkata');
    setPriority('10');
    setDisplayOrder('0');
    setIsFeatured(false);
    setDesktopAsset(null);
    setMobileAsset(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (c: any) => {
    setEditingId(c.id);
    setName(c.name || '');
    setDescription(c.description || '');
    setCampaignCode(c.campaignCode || '');
    setCampaignType(c.campaignType || 'PROMOTIONAL');
    setDestinationType(c.destinationType || 'WEBSITE_URL');
    setDestinationUrl(c.destinationUrl || '');
    setInternalRoute(c.internalRoute || '');
    setPlatforms((c.platforms || []).map((p: any) => p.platform) || ['BOTH']);
    setAudienceType(c.audiences?.[0]?.audienceType || 'ALL_CUSTOMERS');
    setStartAt(c.startAt ? new Date(c.startAt).toISOString().slice(0, 16) : '');
    setEndAt(c.endAt ? new Date(c.endAt).toISOString().slice(0, 16) : '');
    setTimezone(c.timezone || 'Asia/Kolkata');
    setPriority(String(c.priority ?? 0));
    setDisplayOrder(String(c.displayOrder ?? 0));
    setIsFeatured(Boolean(c.isFeatured));
    setDesktopAsset((c.assets || []).find((a: any) => a.deviceType === 'DESKTOP') || null);
    setMobileAsset((c.assets || []).find((a: any) => a.deviceType === 'MOBILE') || null);
    setDrawerOpen(true);
  };

  const handleUpload = async (device: 'DESKTOP' | 'MOBILE', file?: File) => {
    if (!file) return;
    setUploadingDevice(device);
    setError(null);
    try {
      const res = await campaignsApi.uploadMedia(file);
      const asset = { ...res.data, deviceType: device, platform: 'BOTH', displayOrder: device === 'DESKTOP' ? 0 : 1 };
      if (device === 'DESKTOP') setDesktopAsset(asset);
      else setMobileAsset(asset);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingDevice(null);
    }
  };

  const handleSave = async (targetStatus: 'DRAFT' | 'SCHEDULED' | 'ACTIVE') => {
    if (!name.trim()) {
      setError('Campaign name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const assets = [desktopAsset, mobileAsset].filter(Boolean);
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        campaignCode: campaignCode.trim() || undefined,
        campaignType,
        destinationType,
        destinationUrl: destinationUrl.trim() || null,
        internalRoute: internalRoute.trim() || null,
        platforms: platforms.length ? platforms : ['BOTH'],
        audienceType,
        startAt: startAt ? new Date(startAt).toISOString() : null,
        endAt: endAt ? new Date(endAt).toISOString() : null,
        timezone,
        priority: Number(priority) || 0,
        displayOrder: Number(displayOrder) || 0,
        isFeatured,
        status: targetStatus,
        assets,
      };
      if (editingId) {
        await campaignsApi.update(editingId, payload);
        showToast('Campaign updated');
      } else {
        await campaignsApi.create(payload);
        showToast('Campaign created');
      }
      setDrawerOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save campaign');
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (id: string, action: 'publish' | 'pause' | 'archive' | 'duplicate' | 'delete') => {
    try {
      if (action === 'publish') await campaignsApi.publish(id);
      if (action === 'pause') await campaignsApi.pause(id);
      if (action === 'archive') await campaignsApi.archive(id);
      if (action === 'duplicate') await campaignsApi.duplicate(id);
      if (action === 'delete') await campaignsApi.remove(id);
      await loadData();
      showToast(`Campaign ${action}d`);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action} campaign`);
    }
  };

  const tabCount = (tab: string) => {
    if (!stats) return 0;
    if (tab === 'ALL') return stats.totalCampaigns ?? 0;
    if (tab === 'DRAFT') return stats.draftCampaigns ?? 0;
    if (tab === 'SCHEDULED') return stats.scheduledCampaigns ?? 0;
    if (tab === 'ACTIVE') return stats.activeCampaigns ?? 0;
    if (tab === 'PAUSED') return stats.pausedCampaigns ?? 0;
    if (tab === 'EXPIRED') return stats.expiredCampaigns ?? 0;
    if (tab === 'ARCHIVED') return stats.archivedCampaigns ?? 0;
    return 0;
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
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Marketing Campaigns</h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Create, schedule and manage promotional campaigns across the Hopkid Website and Flutter Customer App.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 font-bold text-ink-muted hover:bg-surface"
          >
            <RiRefreshLine className="h-4 w-4" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openCreateDrawer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark"
          >
            <RiAddLine className="h-4 w-4" />
            <span>Create Campaign</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total Campaigns', val: stats?.totalCampaigns ?? 0, tone: 'text-brand bg-mint' },
          { label: 'Active Campaigns', val: stats?.activeCampaigns ?? 0, tone: 'text-emerald-700 bg-emerald-50' },
          { label: 'Draft Campaigns', val: stats?.draftCampaigns ?? 0, tone: 'text-slate-700 bg-slate-100' },
          { label: 'Scheduled Campaigns', val: stats?.scheduledCampaigns ?? 0, tone: 'text-sky-700 bg-sky-50' },
          { label: 'Expired Campaigns', val: stats?.expiredCampaigns ?? 0, tone: 'text-rose-700 bg-rose-50' },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <span className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${c.tone}`}>
              <RiMegaphoneLine className="h-4 w-4" />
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
              {t} ({tabCount(t)})
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setViewMode('TABLE')}
            className={`rounded-lg p-2 ${viewMode === 'TABLE' ? 'bg-mint text-brand-dark' : 'text-ink-muted'}`}
          >
            <RiListCheck2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('GRID')}
            className={`rounded-lg p-2 ${viewMode === 'GRID' ? 'bg-mint text-brand-dark' : 'text-ink-muted'}`}
          >
            <RiLayoutGridLine className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs md:grid-cols-12">
        <div className="relative md:col-span-5">
          <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search campaign name, code or description..."
            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
          >
            <option value="">All Campaign Types</option>
            {CAMPAIGN_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
          >
            <option value="">All Platforms</option>
            <option value="WEBSITE">Website</option>
            <option value="FLUTTER_APP">Flutter Customer App</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Listing */}
      {loading ? (
        <div className="rounded-2xl border border-line bg-white p-12 text-center">
          <RiLoader4Line className="mx-auto h-6 w-6 animate-spin text-brand" />
        </div>
      ) : campaigns.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-12 text-center text-xs text-ink-muted">
          No campaigns found. Click "Create Campaign" to launch a promotional campaign.
        </div>
      ) : viewMode === 'GRID' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((c) => {
            const thumb = c.assets?.[0]?.imageUrl;
            return (
              <div key={c.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
                <div className="h-36 bg-surface">
                  {thumb ? (
                    <img src={resolveImg(thumb)} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-ink-muted">No banner uploaded</div>
                  )}
                </div>
                <div className="p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-brand">{c.campaignCode}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ''}`}>
                      {c.status}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-ink">{c.name}</div>
                  <div className="text-ink-muted">
                    {c.campaignType.replace(/_/g, ' ')} · Priority {c.priority}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    <button type="button" onClick={() => openEditDrawer(c)} className="rounded-lg border border-line px-2.5 py-1 font-bold">Edit</button>
                    {c.status !== 'ACTIVE' && (
                      <button type="button" onClick={() => void handleAction(c.id, 'publish')} className="rounded-lg bg-brand px-2.5 py-1 font-bold text-white">Publish</button>
                    )}
                    {c.status === 'ACTIVE' && (
                      <button type="button" onClick={() => void handleAction(c.id, 'pause')} className="rounded-lg border border-amber-200 px-2.5 py-1 font-bold text-amber-700">Pause</button>
                    )}
                    <button type="button" onClick={() => void handleAction(c.id, 'duplicate')} className="rounded-lg border border-line px-2.5 py-1 font-bold">Duplicate</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Campaign</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Platform</th>
                  <th className="px-4 py-3">Audience</th>
                  <th className="px-4 py-3">Schedule</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {campaigns.map((c) => {
                  const thumb = c.assets?.[0]?.imageUrl;
                  return (
                    <tr key={c.id} className="hover:bg-surface">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {thumb ? (
                            <img src={resolveImg(thumb)} alt="" className="h-10 w-16 rounded-lg border border-line object-cover" />
                          ) : (
                            <div className="flex h-10 w-16 items-center justify-center rounded-lg bg-[#F4F4F5] text-ink-muted">
                              <RiMegaphoneLine className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-ink">{c.name}</div>
                            <div className="font-mono text-[10px] text-ink-muted">{c.campaignCode}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{c.campaignType.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 font-semibold text-ink">
                        {(c.platforms || []).map((p: any) => p.platform).join(', ') || 'BOTH'}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {(c.audiences?.[0]?.audienceType || 'ALL_CUSTOMERS').replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-ink-muted">
                        {c.startAt ? new Date(c.startAt).toLocaleDateString('en-IN') : 'Immediate'} →{' '}
                        {c.endAt ? new Date(c.endAt).toLocaleDateString('en-IN') : 'Ongoing'}
                      </td>
                      <td className="px-4 py-3 font-bold text-ink">{c.priority}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ''}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button type="button" title="Edit / Preview" onClick={() => openEditDrawer(c)} className="rounded-lg border border-line p-1.5 hover:bg-surface">
                            <RiEditLine className="h-3.5 w-3.5" />
                          </button>
                          {c.status !== 'ACTIVE' && c.status !== 'ARCHIVED' && (
                            <button type="button" title="Publish" onClick={() => void handleAction(c.id, 'publish')} className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700 hover:bg-emerald-50">
                              <RiPlayCircleLine className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {c.status === 'ACTIVE' && (
                            <button type="button" title="Pause" onClick={() => void handleAction(c.id, 'pause')} className="rounded-lg border border-amber-200 p-1.5 text-amber-700 hover:bg-amber-50">
                              <RiPauseCircleLine className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button type="button" title="Duplicate" onClick={() => void handleAction(c.id, 'duplicate')} className="rounded-lg border border-line p-1.5 hover:bg-surface">
                            <RiFileCopyLine className="h-3.5 w-3.5" />
                          </button>
                          {c.status === 'DRAFT' ? (
                            <button type="button" title="Delete Draft" onClick={() => void handleAction(c.id, 'delete')} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50">
                              <RiDeleteBinLine className="h-3.5 w-3.5" />
                            </button>
                          ) : c.status !== 'ARCHIVED' ? (
                            <button type="button" title="Archive" onClick={() => void handleAction(c.id, 'archive')} className="rounded-lg border border-line p-1.5 text-ink-muted hover:bg-surface">
                              <RiArchiveLine className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-xs shadow-2xs">
        <span className="text-ink-muted">
          Page {meta.page} of {meta.totalPages || 1} ({meta.total} campaigns)
        </span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">
            Prev
          </button>
          <button type="button" disabled={page >= (meta.totalPages || 1)} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40">
            Next
          </button>
        </div>
      </div>

      {/* Create / Edit Campaign Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-dvh w-full flex-col bg-white shadow-2xl sm:max-w-[820px]">
            {/* Sticky Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-base font-extrabold text-ink">
                  {editingId ? 'Edit Campaign' : 'Create Marketing Campaign'}
                </h2>
                <p className="text-xs text-ink-muted">Configure campaign media, targeting, schedule, and live preview.</p>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5]">
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-5 text-xs">
              {/* Section 1: Basic Info */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">1. Basic Information</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Campaign Name *</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Summer Kids Fest 2026" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Internal Campaign Code</label>
                    <input value={campaignCode} onChange={(e) => setCampaignCode(e.target.value)} placeholder="Auto-generated if blank" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono" />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Campaign Type</label>
                    <select value={campaignType} onChange={(e) => setCampaignType(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium">
                      {CAMPAIGN_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Audience Targeting</label>
                    <select value={audienceType} onChange={(e) => setAudienceType(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium">
                      {AUDIENCE_TYPES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Description</label>
                  <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                </div>
              </div>

              {/* Section 2: Media Upload */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">2. Campaign Media (JPG, PNG, WebP)</div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(['DESKTOP', 'MOBILE'] as const).map((dev) => {
                    const asset = dev === 'DESKTOP' ? desktopAsset : mobileAsset;
                    const isUploading = uploadingDevice === dev;
                    return (
                      <div key={dev} className="rounded-xl border border-dashed border-[#D4D4D8] bg-surface p-3">
                        <div className="mb-2 flex items-center justify-between font-bold text-ink">
                          <span>{dev === 'DESKTOP' ? 'Desktop Banner' : 'Mobile / App Banner'}</span>
                          {asset && (
                            <button type="button" onClick={() => (dev === 'DESKTOP' ? setDesktopAsset(null) : setMobileAsset(null))} className="text-rose-600">
                              Remove
                            </button>
                          )}
                        </div>
                        {asset ? (
                          <img src={resolveImg(asset.imageUrl)} alt="" className="h-28 w-full rounded-lg object-cover" />
                        ) : (
                          <label className="flex h-28 cursor-pointer flex-col items-center justify-center gap-1 text-ink-muted">
                            {isUploading ? <RiLoader4Line className="h-5 w-5 animate-spin text-brand" /> : <RiUploadCloud2Line className="h-6 w-6 text-brand" />}
                            <span>{isUploading ? 'Uploading...' : `Upload ${dev.toLowerCase()} image`}</span>
                            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void handleUpload(dev, e.target.files?.[0])} />
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 3 & 4: Destination & Platforms */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">3. Destination & Target Platforms</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Destination Type</label>
                    <select value={destinationType} onChange={(e) => setDestinationType(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium">
                      {DESTINATION_TYPES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Destination URL / Route</label>
                    <input value={destinationUrl} onChange={(e) => setDestinationUrl(e.target.value)} placeholder="/shop?collection=summer" className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-medium" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  {['WEBSITE', 'FLUTTER_APP', 'BOTH'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlatforms([p])}
                      className={`rounded-xl border px-3 py-1.5 font-bold ${
                        platforms.includes(p) ? 'border-brand bg-mint text-brand-dark' : 'border-line text-ink-muted'
                      }`}
                    >
                      {p.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section 5 & 6: Scheduling & Display */}
              <div className="space-y-3 rounded-2xl border border-line p-4">
                <div className="font-extrabold text-ink">4. Scheduling & Display Priority</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Start Date & Time</label>
                    <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">End Date & Time</label>
                    <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-medium" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Priority</label>
                    <input type="number" min={0} value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-bold" />
                  </div>
                </div>
              </div>

              {/* Section 7: Live Preview */}
              <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-extrabold text-ink">
                    <RiEyeLine className="h-4 w-4 text-brand" />
                    <span>Live Preview</span>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setPreviewMode('DESKTOP')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${previewMode === 'DESKTOP' ? 'bg-brand text-white' : 'bg-white text-ink-muted'}`}>
                      <RiComputerLine className="h-3.5 w-3.5" /> Desktop
                    </button>
                    <button type="button" onClick={() => setPreviewMode('MOBILE')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${previewMode === 'MOBILE' ? 'bg-brand text-white' : 'bg-white text-ink-muted'}`}>
                      <RiSmartphoneLine className="h-3.5 w-3.5" /> Mobile / App
                    </button>
                  </div>
                </div>
                <div className={`mx-auto overflow-hidden rounded-xl border border-line bg-white p-3 ${previewMode === 'MOBILE' ? 'max-w-xs' : 'w-full'}`}>
                  {(previewMode === 'MOBILE' ? mobileAsset || desktopAsset : desktopAsset || mobileAsset) ? (
                    <img
                      src={resolveImg((previewMode === 'MOBILE' ? mobileAsset || desktopAsset : desktopAsset || mobileAsset).imageUrl)}
                      alt=""
                      className="h-36 w-full rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-28 items-center justify-center rounded-lg bg-[#F4F4F5] text-ink-muted">
                      Upload a banner image to preview
                    </div>
                  )}
                  <div className="mt-2 font-extrabold text-ink">{name || 'Campaign Title'}</div>
                  <div className="text-[11px] text-ink-muted">{description || 'Campaign description preview'}</div>
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-white px-5 py-3.5 text-xs">
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl border border-line px-4 py-2.5 font-bold text-ink-muted">
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={() => void handleSave('DRAFT')} className="rounded-xl border border-line px-4 py-2.5 font-bold text-ink hover:bg-surface">
                Save Draft
              </button>
              {startAt && (
                <button type="button" disabled={saving} onClick={() => void handleSave('SCHEDULED')} className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-4 py-2.5 font-bold text-white hover:bg-sky-700">
                  <RiCalendarLine className="h-4 w-4" /> Schedule
                </button>
              )}
              <button type="button" disabled={saving} onClick={() => void handleSave('ACTIVE')} className="inline-flex items-center gap-1 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:bg-brand-dark">
                {saving && <RiLoader4Line className="h-4 w-4 animate-spin" />}
                <span>Publish Campaign</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
