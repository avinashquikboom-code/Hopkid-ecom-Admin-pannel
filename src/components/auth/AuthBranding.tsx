import React from 'react';
import { RiArchiveStackLine, RiLineChartLine, RiMegaphoneLine } from '@remixicon/react';

const FEATURES = [
  { icon: RiArchiveStackLine, label: 'Manage Products & Inventory' },
  { icon: RiLineChartLine, label: 'Track Orders & Sales in Real-time' },
  { icon: RiMegaphoneLine, label: 'Run Campaigns & Offers' },
];

export const AuthLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`inline-flex flex-col items-end ${className}`}>
    <img src="/hopkid-wordmark.png" alt="Hopkid" className="h-auto w-40" />
    <span className="font-brand text-xs font-medium text-brand-dark">by Little Laugh</span>
  </div>
);

export const AuthBranding: React.FC = () => (
  <aside className="relative hidden flex-col p-6 md:flex lg:p-10 xl:px-16">
    <AuthLogo className="self-start" />

    <div className="my-auto pt-8">
      <h2 className="max-w-md text-3xl leading-tight font-bold text-ink xl:text-4xl">
        Hopkid Ecommerce Admin
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed font-medium text-ink-muted xl:text-base">
        Manage products, orders, customers, marketing and grow your business in one place.
      </p>

      <ul className="mt-6 space-y-3">
        {FEATURES.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3 text-sm font-semibold text-ink">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-strong text-brand-dark">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            {label}
          </li>
        ))}
      </ul>

      <div className="relative mt-8 ml-auto w-full max-w-md lg:mr-4">
        <div
          aria-hidden
          className="absolute -inset-3 rotate-3 rounded-[40%_60%_55%_45%] bg-mint-strong"
        />
        <img
          src="/images/welcome-kids.jpg"
          alt="Three smiling children in Hopkid clothes"
          className="relative aspect-[4/3] w-full rounded-3xl object-cover shadow-lg shadow-brand-dark/10"
        />
      </div>
    </div>
  </aside>
);
