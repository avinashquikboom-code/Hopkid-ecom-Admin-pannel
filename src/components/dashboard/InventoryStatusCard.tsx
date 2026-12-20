import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HopkidIcon } from '../common/HopkidIcon';
import type { InventoryItem, StockStatus } from '../../types/dashboard';

interface InventoryStatusCardProps {
  items: InventoryItem[];
  loading?: boolean;
}

const STOCK_BADGE: Record<StockStatus, string> = {
  'In Stock': 'bg-[#E7F8EA] text-[#15803D]',
  'Low Stock': 'bg-[#F1F3CD] text-[#B45309]',
  'Out of Stock': 'bg-[#FFE4D4] text-berry',
};

export const InventoryStatusCard: React.FC<InventoryStatusCardProps> = ({
  items,
  loading,
}) => {
  const navigate = useNavigate();

  return (
    <section className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-ink">Inventory Status</h2>
        <button
          type="button"
          onClick={() => navigate('/inventory')}
          className="inline-flex items-center gap-1 rounded-lg bg-mint px-3 py-1.5 text-xs font-bold text-brand transition-colors hover:bg-mint-strong"
        >
          View All
          <HopkidIcon name="arrowUpRight" className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="h-[200px] animate-pulse rounded-xl bg-surface" />
      ) : items.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-xl bg-surface text-sm text-ink-muted">
          No inventory items to display.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate('/inventory')}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line/70 bg-surface/60 p-3 transition-all hover:border-brand/40 hover:bg-mint/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-brand shadow-2xs ${item.colorSwatch}`}
                >
                  <HopkidIcon name={item.iconName} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-ink">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-ink-muted">
                    SKU: <span className="font-semibold text-ink">{item.sku}</span>
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STOCK_BADGE[item.status]}`}
                >
                  {item.status}
                </span>
                <div className="w-10 text-right">
                  <p className="text-sm font-extrabold text-ink">
                    {item.quantity}
                  </p>
                  <p className="text-[10px] font-medium text-ink-muted">qty</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
