import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HopkidIcon } from '../common/HopkidIcon';
import type { TopProduct } from '../../types/dashboard';

interface TopProductsCardProps {
  products: TopProduct[];
  loading?: boolean;
}

const RANK_STYLE: Record<number, string> = {
  1: 'bg-[#FEF3C7] text-[#B45309] ring-1 ring-[#FDE68A]',
  2: 'bg-mint-strong text-brand ring-1 ring-mint-strong',
  3: 'bg-[#FFE4D4] text-berry ring-1 ring-[#FBCFE8]',
};

export const TopProductsCard: React.FC<TopProductsCardProps> = ({
  products,
  loading,
}) => {
  const navigate = useNavigate();

  return (
    <section className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-ink">
            Top Selling Products
          </h2>
          <HopkidIcon name="trophy" className="h-4 w-4 text-[#F59E0B]" />
        </div>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:text-brand-dark"
        >
          View All
          <HopkidIcon name="arrowUpRight" className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="h-[220px] animate-pulse rounded-xl bg-surface" />
      ) : products.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center rounded-xl bg-surface text-sm text-ink-muted">
          No top products found.
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate('/products')}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line/70 bg-surface/60 p-3 transition-all hover:border-brand/40 hover:bg-mint/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    RANK_STYLE[product.rank] ?? 'bg-gray-100 text-gray-700'
                  }`}
                >
                  #{product.rank}
                </span>

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-brand shadow-2xs ${product.bgTint}`}
                >
                  <HopkidIcon name={product.iconName} className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-ink">
                    {product.name}{' '}
                    <span className="font-medium text-ink-muted">
                      ({product.variant})
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-brand">
                    {product.sold.toLocaleString('en-IN')} Sold
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-extrabold text-ink">{product.price}</p>
                <p className="text-[11px] font-medium text-ink-muted">Unit price</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
