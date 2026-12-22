import React from 'react';
import {
  RiArchiveLine,
  RiArrowDownLine,
  RiArrowUpLine,
  RiDeleteBinLine,
  RiEditLine,
  RiFileCopyLine,
  RiLoader4Line,
  RiPauseCircleLine,
  RiPlayCircleLine,
} from '@remixicon/react';
import { resolveMediaUrl } from '@/shared/lib/media';
import { STATUS_BADGE } from '../lib/banners';

interface BannerListProps {
  loading: boolean;
  banners: any[];
  viewMode: 'GRID' | 'TABLE';
  handleMove: (index: number, dir: 1 | -1) => Promise<void>;
  openEdit: (b: any) => void;
  handleStatusAction: (id: string, status: string, isActive: boolean) => Promise<void>;
  handleDuplicate: (id: string) => Promise<void>;
  setDeleteTarget: React.Dispatch<any>;
}

export const BannerList: React.FC<BannerListProps> = ({
  loading,
  banners,
  viewMode,
  handleMove,
  openEdit,
  handleStatusAction,
  handleDuplicate,
  setDeleteTarget,
}) => (
  <>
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
          <div
            key={b.id}
            className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs"
          >
            <div className="relative h-40 bg-surface">
              <img
                src={resolveMediaUrl(b.desktopImageUrl || b.imageUrl)}
                alt={b.title}
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-xs ${STATUS_BADGE[b.status] || ''}`}
              >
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
                {b.websiteVisible && (
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-ink">Website</span>
                )}
                {b.appVisible && (
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-ink">Flutter App</span>
                )}
                {b.mobileImageUrl && (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">
                    Mobile Asset
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-line">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => void handleMove(idx, -1)}
                    disabled={idx === 0}
                    title="Move Up"
                    className="rounded-lg border border-line p-1.5 disabled:opacity-30"
                  >
                    <RiArrowUpLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMove(idx, 1)}
                    disabled={idx === banners.length - 1}
                    title="Move Down"
                    className="rounded-lg border border-line p-1.5 disabled:opacity-30"
                  >
                    <RiArrowDownLine className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    title="Edit / Preview"
                    className="rounded-lg border border-line p-1.5 hover:bg-surface"
                  >
                    <RiEditLine className="h-3.5 w-3.5" />
                  </button>
                  {b.status === 'PUBLISHED' ? (
                    <button
                      type="button"
                      onClick={() => void handleStatusAction(b.id, 'DRAFT', false)}
                      title="Deactivate"
                      className="rounded-lg border border-amber-200 p-1.5 text-amber-700"
                    >
                      <RiPauseCircleLine className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleStatusAction(b.id, 'PUBLISHED', true)}
                      title="Publish"
                      className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700"
                    >
                      <RiPlayCircleLine className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDuplicate(b.id)}
                    title="Duplicate"
                    className="rounded-lg border border-line p-1.5"
                  >
                    <RiFileCopyLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStatusAction(b.id, 'ARCHIVED', false)}
                    title="Archive"
                    className="rounded-lg border border-line p-1.5"
                  >
                    <RiArchiveLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(b)}
                    title="Delete"
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600"
                  >
                    <RiDeleteBinLine className="h-3.5 w-3.5" />
                  </button>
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
                      <img
                        src={resolveMediaUrl(b.desktopImageUrl || b.imageUrl)}
                        alt=""
                        className="h-10 w-16 rounded-lg border border-line object-cover"
                      />
                      <div>
                        <div className="font-bold text-ink">{b.title}</div>
                        <div className="text-[11px] text-ink-muted">{b.subtitle || '—'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{b.placement}</td>
                  <td className="px-4 py-3 text-ink-muted">
                    {[b.websiteVisible && 'Website', b.appVisible && 'App']
                      .filter(Boolean)
                      .join(', ')}
                  </td>
                  <td className="px-4 py-3 font-bold">{b.priority}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[b.status] || ''}`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="rounded-lg border border-line p-1.5"
                      >
                        <RiEditLine className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600"
                      >
                        <RiDeleteBinLine className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </>
);
