import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HopkidIcon } from '../common/HopkidIcon';
import { ecommerceAdminApi } from '../../services/ecommerceAdminApi';

interface BannerRecord {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  desktopImageUrl?: string | null;
  mobileImageUrl?: string | null;
  ctaText?: string | null;
  linkUrl?: string | null;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export const PromoBannerCard: React.FC = () => {
  const navigate = useNavigate();
  const [banner, setBanner] = useState<BannerRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    ecommerceAdminApi
      .getBanners()
      .then((res) => {
        if (!active) return;
        const rows: BannerRecord[] = res.data || [];
        const featured = rows.find((b) => b.isActive) || rows[0] || null;
        setBanner(featured);
      })
      .catch(() => {
        if (active) setBanner(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="h-44 animate-pulse rounded-3xl border border-line bg-mint/60 p-6" />
    );
  }

  if (!banner) {
    return (
      <section className="relative overflow-hidden rounded-3xl border border-dashed border-brand/40 bg-gradient-to-br from-mint via-white to-surface p-6 shadow-xs">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-brand-dark shadow-2xs ring-1 ring-line">
              <HopkidIcon name="crown" active className="h-3.5 w-3.5 text-brand" />
              Featured Banner
            </span>
            <h3 className="font-brand mt-2.5 text-xl font-bold text-ink">
              No Featured Banner Published
            </h3>
            <p className="mt-1 text-xs font-medium text-ink-muted">
              Publish a seasonal kids fashion banner to showcase on your storefront and mobile app.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/banners')}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-dark"
          >
            Create Banner
            <HopkidIcon name="arrowRight" className="h-4 w-4" />
          </button>
        </div>
      </section>
    );
  }

  const displayImage = banner.desktopImageUrl || banner.imageUrl;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-mint via-white to-mint-strong/70 p-5 shadow-sm sm:p-6">
      {/* Soft decorative teal shapes */}
      <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-brand/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-sunshine/15 blur-2xl" />

      <div className="relative z-10 flex flex-col-reverse items-stretch justify-between gap-5 md:flex-row md:items-center">
        {/* Left Section */}
        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-brand-dark shadow-2xs ring-1 ring-line">
              <HopkidIcon name="crown" active className="h-3.5 w-3.5 text-brand" />
              Featured Banner
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                banner.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}
            >
              {banner.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <h3 className="font-brand text-2xl font-bold leading-tight text-ink sm:text-3xl">
            {banner.title}
          </h3>
          <p className="font-body max-w-md text-xs font-medium leading-relaxed text-ink-muted sm:text-sm">
            {banner.subtitle || 'Trendy Looks for Your Little Ones'}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('/banners')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-dark hover:shadow-md"
            >
              Manage Banner
              <HopkidIcon name="arrowRight" className="h-3.5 w-3.5" />
            </button>
            {banner.ctaText && (
              <span className="rounded-xl bg-white/80 px-3 py-2 text-[11px] font-bold text-brand-dark ring-1 ring-line">
                CTA: {banner.ctaText}
              </span>
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-line md:h-36 md:w-44">
          <img
            src={displayImage}
            alt={banner.title}
            loading="lazy"
            className="h-full w-full rounded-xl object-cover"
          />
        </div>
      </div>
    </section>
  );
};
