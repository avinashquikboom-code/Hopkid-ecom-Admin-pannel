import React from 'react';
import { RiAddLine, RiEditLine } from '@remixicon/react';
import type { WarehouseRow } from '../types';
import { type ActiveTab } from '../lib/inventory';

interface WarehouseGridProps {
  setEditingWarehouse: React.Dispatch<React.SetStateAction<WarehouseRow | null>>;
  setWarehouseOpen: React.Dispatch<React.SetStateAction<boolean>>;
  warehouses: WarehouseRow[];
  setWarehouseFilter: React.Dispatch<React.SetStateAction<string>>;
  setActiveTab: React.Dispatch<React.SetStateAction<ActiveTab>>;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  handleToggleWarehouse: (wh: WarehouseRow) => Promise<void>;
}

export const WarehouseGrid: React.FC<WarehouseGridProps> = ({
  setEditingWarehouse,
  setWarehouseOpen,
  warehouses,
  setWarehouseFilter,
  setActiveTab,
  setPage,
  handleToggleWarehouse,
}) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <h2 className="text-base font-extrabold text-ink">Warehouses & Store Locations</h2>
      <button
        type="button"
        onClick={() => {
          setEditingWarehouse(null);
          setWarehouseOpen(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-dark"
      >
        <RiAddLine className="h-4 w-4" />
        <span>Add Warehouse</span>
      </button>
    </div>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {warehouses.map((wh) => (
        <div key={wh.id} className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-brand">{wh.code}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    wh.isActive
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  {wh.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <h3 className="mt-1 text-base font-extrabold text-ink">{wh.name}</h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                {[wh.address, wh.city, wh.state].filter(Boolean).join(', ') ||
                  'No address configured'}
              </p>
              {wh.managerName && (
                <p className="mt-1 text-[11px] text-ink-muted">Manager: {wh.managerName}</p>
              )}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface p-3 text-center text-xs">
            <div>
              <div className="text-[10px] text-ink-muted">Items</div>
              <div className="font-extrabold text-ink">{wh.totalInventoryItems ?? 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-ink-muted">On Hand</div>
              <div className="font-extrabold text-brand-dark">{wh.totalOnHandQuantity ?? 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-ink-muted">Low Stock</div>
              <div className="font-extrabold text-amber-600">{wh.lowStockCount ?? 0}</div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setWarehouseFilter(wh.id);
                setActiveTab('ALL');
                setPage(1);
              }}
              className="flex-1 rounded-xl border border-line py-2 font-bold text-ink hover:bg-surface"
            >
              View Stock
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingWarehouse(wh);
                setWarehouseOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-line px-3 py-2 font-bold text-ink-muted hover:bg-surface"
            >
              <RiEditLine className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => handleToggleWarehouse(wh)}
              className="rounded-xl border border-line px-3 py-2 font-bold text-ink-muted hover:bg-surface"
            >
              {wh.isActive ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);
