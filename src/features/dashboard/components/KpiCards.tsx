import React from 'react';
import { HopkidIcon, type HopkidIconName } from '@/shared/components/HopkidIcon';
import type { KpiMetric } from '../types';

interface KpiCardsProps {
  kpis: KpiMetric[];
  loading?: boolean;
}

const CARD_STYLES: Record<
  KpiMetric['id'],
  {
    bg: string;
    iconBg: string;
    iconColor: string;
    iconName: HopkidIconName;
  }
> = {
  sales: {
    bg: 'bg-gradient-to-br from-mint via-mint to-[#FFE4D4]',
    iconBg: 'bg-white',
    iconColor: 'text-brand',
    iconName: 'cart',
  },
  orders: {
    bg: 'bg-[#FFE4D4]',
    iconBg: 'bg-white',
    iconColor: 'text-berry',
    iconName: 'bag',
  },
  customers: {
    bg: 'bg-mint-strong',
    iconBg: 'bg-white',
    iconColor: 'text-brand-dark',
    iconName: 'customers',
  },
  products: {
    bg: 'bg-[#E7F8EA]',
    iconBg: 'bg-white',
    iconColor: 'text-[#16A34A]',
    iconName: 'package',
  },
};

export const KpiCards: React.FC<KpiCardsProps> = ({ kpis, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-[92px] animate-pulse rounded-2xl border border-line bg-white p-5"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => {
        const style = CARD_STYLES[kpi.id];

        return (
          <div
            key={kpi.id}
            className={`group relative overflow-hidden rounded-2xl border border-line/80 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${style.bg}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold text-ink-muted">{kpi.label}</p>
                <p className="mt-1.5 text-[24px] font-extrabold tracking-tight text-ink">
                  {kpi.value}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-xs ${style.iconBg}`}
              >
                <HopkidIcon name={style.iconName} className={`h-5 w-5 ${style.iconColor}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
