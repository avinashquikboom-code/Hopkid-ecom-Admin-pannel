import React from 'react';
import {
  RiArchiveLine,
  RiDeleteBinLine,
  RiEditLine,
  RiFileCopyLine,
  RiLoader4Line,
  RiMegaphoneLine,
  RiPauseCircleLine,
  RiPlayCircleLine,
} from '@remixicon/react';
import { resolveMediaUrl } from '@/shared/lib/media';
import { STATUS_BADGE } from '../lib/marketing-campaigns';

interface CampaignListProps {
  loading: boolean;
  campaigns: any[];
  viewMode: 'TABLE' | 'GRID';
  openEditDrawer: (c: any) => void;
  handleAction: (
    id: string,
    action: 'publish' | 'pause' | 'archive' | 'duplicate' | 'delete',
  ) => Promise<void>;
}

export const CampaignList: React.FC<CampaignListProps> = ({
  loading,
  campaigns,
  viewMode,
  openEditDrawer,
  handleAction,
}) => (
  <>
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
            <div
              key={c.id}
              className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs"
            >
              <div className="h-36 bg-surface">
                {thumb ? (
                  <img
                    src={resolveMediaUrl(thumb)}
                    alt={c.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-ink-muted">
                    No banner uploaded
                  </div>
                )}
              </div>
              <div className="p-4 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-brand">
                    {c.campaignCode}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ''}`}
                  >
                    {c.status}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-ink">{c.name}</div>
                <div className="text-ink-muted">
                  {c.campaignType.replace(/_/g, ' ')} · Priority {c.priority}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  <button
                    type="button"
                    onClick={() => openEditDrawer(c)}
                    className="rounded-lg border border-line px-2.5 py-1 font-bold"
                  >
                    Edit
                  </button>
                  {c.status !== 'ACTIVE' && (
                    <button
                      type="button"
                      onClick={() => void handleAction(c.id, 'publish')}
                      className="rounded-lg bg-brand px-2.5 py-1 font-bold text-white"
                    >
                      Publish
                    </button>
                  )}
                  {c.status === 'ACTIVE' && (
                    <button
                      type="button"
                      onClick={() => void handleAction(c.id, 'pause')}
                      className="rounded-lg border border-amber-200 px-2.5 py-1 font-bold text-amber-700"
                    >
                      Pause
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleAction(c.id, 'duplicate')}
                    className="rounded-lg border border-line px-2.5 py-1 font-bold"
                  >
                    Duplicate
                  </button>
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
                          <img
                            src={resolveMediaUrl(thumb)}
                            alt=""
                            className="h-10 w-16 rounded-lg border border-line object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-16 items-center justify-center rounded-lg bg-[#F4F4F5] text-ink-muted">
                            <RiMegaphoneLine className="h-4 w-4" />
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-ink">{c.name}</div>
                          <div className="font-mono text-[10px] text-ink-muted">
                            {c.campaignCode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {c.campaignType.replace(/_/g, ' ')}
                    </td>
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
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ''}`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="Edit / Preview"
                          onClick={() => openEditDrawer(c)}
                          className="rounded-lg border border-line p-1.5 hover:bg-surface"
                        >
                          <RiEditLine className="h-3.5 w-3.5" />
                        </button>
                        {c.status !== 'ACTIVE' && c.status !== 'ARCHIVED' && (
                          <button
                            type="button"
                            title="Publish"
                            onClick={() => void handleAction(c.id, 'publish')}
                            className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700 hover:bg-emerald-50"
                          >
                            <RiPlayCircleLine className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {c.status === 'ACTIVE' && (
                          <button
                            type="button"
                            title="Pause"
                            onClick={() => void handleAction(c.id, 'pause')}
                            className="rounded-lg border border-amber-200 p-1.5 text-amber-700 hover:bg-amber-50"
                          >
                            <RiPauseCircleLine className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Duplicate"
                          onClick={() => void handleAction(c.id, 'duplicate')}
                          className="rounded-lg border border-line p-1.5 hover:bg-surface"
                        >
                          <RiFileCopyLine className="h-3.5 w-3.5" />
                        </button>
                        {c.status === 'DRAFT' ? (
                          <button
                            type="button"
                            title="Delete Draft"
                            onClick={() => void handleAction(c.id, 'delete')}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <RiDeleteBinLine className="h-3.5 w-3.5" />
                          </button>
                        ) : c.status !== 'ARCHIVED' ? (
                          <button
                            type="button"
                            title="Archive"
                            onClick={() => void handleAction(c.id, 'archive')}
                            className="rounded-lg border border-line p-1.5 text-ink-muted hover:bg-surface"
                          >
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
  </>
);
