import React, { useEffect, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

export const CouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    type: 'PERCENTAGE',
    discountValue: '15',
    minOrderAmount: '499',
    maxDiscountAmount: '300',
  });

  const load = async () => {
    try {
      const res = await ecommerceAdminApi.getCoupons();
      setCoupons(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load coupons.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const now = new Date();
      const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      await ecommerceAdminApi.createCoupon({
        name: form.name,
        code: form.code.toUpperCase(),
        type: form.type,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
        startsAt: now.toISOString(),
        endsAt: nextMonth.toISOString(),
        isActive: true,
      });
      setForm({ name: '', code: '', type: 'PERCENTAGE', discountValue: '15', minOrderAmount: '499', maxDiscountAmount: '300' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create coupon.');
    }
  };

  const toggleActive = async (c: any) => {
    try {
      await ecommerceAdminApi.updateCoupon(c.id, { isActive: !c.isActive });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update coupon.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs">
        <h1 className="text-2xl font-extrabold text-[#242424]">Coupons & Offers Engine</h1>
        <p className="text-xs text-[#545454]">Synced automatically with Ecommerce Website and Flutter App checkout.</p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#DB1215]">
          {error}
        </div>
      )}

      <form onSubmit={createCoupon} className="grid gap-3 rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs sm:grid-cols-6 text-xs">
        <input required placeholder="Offer Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <input required placeholder="CODE (e.g. HOP20)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-bold uppercase" />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold">
          <option value="PERCENTAGE">PERCENTAGE</option>
          <option value="FIXED">FIXED</option>
          <option value="COUPON">COUPON</option>
          <option value="FREE_SHIPPING">FREE_SHIPPING</option>
          <option value="FIRST_ORDER">FIRST_ORDER</option>
        </select>
        <input required type="number" placeholder="Discount Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <input required type="number" placeholder="Min Order ₹" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 font-semibold" />
        <button type="submit" className="rounded-xl bg-[#3BA38B] px-4 py-2 font-bold text-white hover:bg-[#057A70]">Create Coupon</button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#EBEBEB] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EBEBEB] bg-[#F8F8F8] text-[#545454] uppercase">
            <tr>
              <th className="px-4 py-3">Name / Code</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEBEB]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-bold text-[#242424]">
                  {c.name} <span className="ml-1 rounded bg-[#EBF7F4] px-2 py-0.5 text-[#057A70]">{c.code}</span>
                </td>
                <td className="px-4 py-3">{c.type}</td>
                <td className="px-4 py-3 font-bold">{c.type === 'PERCENTAGE' ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                <td className="px-4 py-3">₹{c.minOrderAmount}</td>
                <td className="px-4 py-3">{c.isActive ? 'Active' : 'Inactive'}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => void toggleActive(c)} className="rounded-lg border border-[#EBEBEB] px-3 py-1 font-bold hover:bg-[#EBF7F4]">
                    {c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
