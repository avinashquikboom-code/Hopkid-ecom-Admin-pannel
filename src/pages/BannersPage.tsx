import React, { useEffect, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

export const BannersPage: React.FC = () => {
  const [banners, setBanners] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    desktopImageUrl: '',
    mobileImageUrl: '',
    ctaText: 'Shop Now',
    linkUrl: '/shop',
    placement: 'HOME_HERO',
  });

  const load = async () => {
    try {
      const res = await ecommerceAdminApi.getBanners();
      setBanners(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load banners.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ecommerceAdminApi.createBanner({
        ...form,
        imageUrl: form.imageUrl || form.desktopImageUrl,
        isActive: true,
      });
      setForm({ title: '', subtitle: '', imageUrl: '', desktopImageUrl: '', mobileImageUrl: '', ctaText: 'Shop Now', linkUrl: '/shop', placement: 'HOME_HERO' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create banner.');
    }
  };

  const toggleBanner = async (b: any) => {
    try {
      await ecommerceAdminApi.updateBanner(b.id, { isActive: !b.isActive });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update banner.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs">
        <h1 className="text-2xl font-extrabold text-[#242424]">Banners & Homepage Sliders</h1>
        <p className="text-xs text-[#545454]">Publish responsive hero and category banners to Website & Flutter App.</p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#DB1215]">
          {error}
        </div>
      )}

      <form onSubmit={createBanner} className="grid gap-3 rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs sm:grid-cols-3 text-xs">
        <input required placeholder="Banner Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <input required placeholder="Desktop / Primary Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <input placeholder="Mobile Image URL (optional)" value={form.mobileImageUrl} onChange={(e) => setForm({ ...form, mobileImageUrl: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <input placeholder="CTA Link (e.g. /collections/festive)" value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <button type="submit" className="rounded-xl bg-[#3BA38B] px-4 py-2 font-bold text-white hover:bg-[#057A70]">Publish Banner</button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {banners.map((b) => (
          <div key={b.id} className="overflow-hidden rounded-2xl border border-[#EBEBEB] bg-white shadow-2xs">
            <img src={b.imageUrl} alt={b.title} className="h-36 w-full object-cover bg-[#F8F8F8]" />
            <div className="p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-[#242424]">{b.title}</p>
                <span className="rounded-full bg-[#EBF7F4] px-2.5 py-0.5 text-[10px] font-bold text-[#057A70]">
                  {b.isActive ? 'Active' : 'Hidden'}
                </span>
              </div>
              <p className="text-[#545454]">{b.subtitle || b.placement}</p>
              <button type="button" onClick={() => void toggleBanner(b)} className="w-full rounded-xl border border-[#EBEBEB] py-1.5 font-bold hover:bg-[#EBF7F4]">
                {b.isActive ? 'Hide Banner' : 'Activate Banner'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
