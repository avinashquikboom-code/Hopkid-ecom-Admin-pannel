import React from 'react';
import {
  RiArchiveLine,
  RiArrowLeftRightLine,
  RiEyeLine,
  RiHistoryLine,
  RiLoader4Line,
} from '@remixicon/react';
import type { InventoryRow } from '../types';
import { STATUS_BADGE, type ActiveTab } from '../lib/inventory';

interface StockTableProps {
  invLoading: boolean;
  inventory: InventoryRow[];
  setDetailRow: React.Dispatch<React.SetStateAction<InventoryRow | null>>;
  setAdjustInitialRow: React.Dispatch<React.SetStateAction<InventoryRow | null>>;
  setAdjustOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setTransferInitialRow: React.Dispatch<React.SetStateAction<InventoryRow | null>>;
  setTransferOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  setActiveTab: React.Dispatch<React.SetStateAction<ActiveTab>>;
  setPage: React.Dispatch<React.SetStateAction<number>>;
}

export const StockTable: React.FC<StockTableProps> = ({
  invLoading,
  inventory,
  setDetailRow,
  setAdjustInitialRow,
  setAdjustOpen,
  setTransferInitialRow,
  setTransferOpen,
  setSearch,
  setActiveTab,
  setPage,
}) => (
  <>
    {/* Desktop & Tablet Table */}
    <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Product / Variant</th>
              <th className="px-4 py-3">SKU & Barcode</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">On Hand</th>
              <th className="px-4 py-3">Reserved</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3">Threshold</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {invLoading ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center">
                  <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
                </td>
              </tr>
            ) : inventory.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-ink-muted">
                  No inventory records found. Adjust or receive stock to populate warehouse
                  balances.
                </td>
              </tr>
            ) : (
              inventory.map((row) => {
                const img = row.variant?.product?.images?.[0];
                return (
                  <tr key={row.id} className="hover:bg-surface">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {img ? (
                          <img
                            src={img}
                            alt=""
                            className="h-9 w-9 rounded-lg border border-line object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F4F5] text-ink-muted">
                            <RiArchiveLine className="h-4 w-4" />
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-ink">{row.variant?.product?.name}</div>
                          <div className="text-[11px] text-ink-muted">{row.variant?.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-ink">{row.variant?.sku}</div>
                      {row.primaryBarcode && (
                        <div className="font-mono text-[10px] text-ink-muted">
                          {row.primaryBarcode}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink-muted">{row.warehouse?.name}</td>
                    <td className="px-4 py-3 font-extrabold text-ink">{row.quantityOnHand}</td>
                    <td className="px-4 py-3 font-bold text-amber-600">{row.quantityReserved}</td>
                    <td className="px-4 py-3 font-extrabold text-brand-dark">
                      {row.availableQuantity}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{row.lowStockThreshold}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[row.stockStatus] || ''}`}
                      >
                        {row.stockStatus.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="View Stock Details"
                          onClick={() => setDetailRow(row)}
                          className="rounded-lg border border-line p-1.5 text-ink-muted hover:bg-surface"
                        >
                          <RiEyeLine className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Adjust Stock"
                          onClick={() => {
                            setAdjustInitialRow(row);
                            setAdjustOpen(true);
                          }}
                          className="rounded-lg border border-line px-2.5 py-1 font-bold text-ink hover:bg-mint"
                        >
                          Adjust
                        </button>
                        <button
                          type="button"
                          title="Transfer Stock"
                          onClick={() => {
                            setTransferInitialRow(row);
                            setTransferOpen(true);
                          }}
                          className="rounded-lg border border-line p-1.5 text-brand hover:bg-mint"
                        >
                          <RiArrowLeftRightLine className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="View Movement History"
                          onClick={() => {
                            setSearch(row.variant?.sku || '');
                            setActiveTab('MOVEMENTS');
                            setPage(1);
                          }}
                          className="rounded-lg border border-line p-1.5 text-ink-muted hover:bg-surface"
                        >
                          <RiHistoryLine className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* Mobile Card List */}
    <div className="space-y-3 md:hidden">
      {invLoading ? (
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <RiLoader4Line className="mx-auto h-5 w-5 animate-spin text-brand" />
        </div>
      ) : inventory.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-ink-muted">
          No inventory records found.
        </div>
      ) : (
        inventory.map((row) => (
          <div
            key={row.id}
            className="rounded-2xl border border-line bg-white p-4 shadow-2xs text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-ink">{row.variant?.product?.name}</div>
                <div className="text-[11px] text-ink-muted">
                  {row.variant?.title} · {row.variant?.sku}
                </div>
                <div className="mt-0.5 text-[11px] text-ink-muted">{row.warehouse?.name}</div>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[row.stockStatus] || ''}`}
              >
                {row.stockStatus.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-surface p-2.5 text-center">
              <div>
                <div className="text-[10px] text-ink-muted">On Hand</div>
                <div className="font-extrabold text-ink">{row.quantityOnHand}</div>
              </div>
              <div>
                <div className="text-[10px] text-ink-muted">Reserved</div>
                <div className="font-extrabold text-amber-600">{row.quantityReserved}</div>
              </div>
              <div>
                <div className="text-[10px] text-ink-muted">Available</div>
                <div className="font-extrabold text-brand-dark">{row.availableQuantity}</div>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdjustInitialRow(row);
                  setAdjustOpen(true);
                }}
                className="flex-1 rounded-xl bg-brand py-2 font-bold text-white"
              >
                Adjust
              </button>
              <button
                type="button"
                onClick={() => {
                  setTransferInitialRow(row);
                  setTransferOpen(true);
                }}
                className="flex-1 rounded-xl border border-line py-2 font-bold text-ink"
              >
                Transfer
              </button>
              <button
                type="button"
                onClick={() => setDetailRow(row)}
                className="rounded-xl border border-line px-3 py-2 font-bold text-ink-muted"
              >
                Details
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  </>
);
