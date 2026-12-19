import React, { useEffect, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

export const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await ecommerceAdminApi.getCustomers(search);
      setCustomers(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openDetail = async (id: string) => {
    try {
      const res = await ecommerceAdminApi.getCustomer(id);
      setDetail(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer details.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[#242424]">Customers</h1>
          <p className="text-xs text-[#545454]">View customer profiles, shipping addresses, and purchase history.</p>
        </div>
        <div className="flex gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or phone"
            className="h-10 rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 text-xs font-semibold"
          />
          <button type="button" onClick={() => void load()} className="h-10 rounded-xl bg-[#3BA38B] px-4 text-xs font-bold text-white">
            Search
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#DB1215]">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#EBEBEB] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EBEBEB] bg-[#F8F8F8] text-[#545454] uppercase">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Loyalty Points</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEBEB]">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-[#EBF7F4]/40">
                <td className="px-4 py-3 font-bold text-[#242424]">
                  <div>{c.fullName}</div>
                  <div className="text-[11px] font-normal text-[#545454]">{c.email || '—'}</div>
                </td>
                <td className="px-4 py-3 text-[#545454]">{c.phone}</td>
                <td className="px-4 py-3 font-bold">{c._count?.orders || 0}</td>
                <td className="px-4 py-3">{c.loyaltyPoints}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => void openDetail(c.id)}
                    className="rounded-lg border border-[#EBEBEB] px-3 py-1 font-bold hover:bg-[#EBF7F4]"
                  >
                    View Profile
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-3">
              <h2 className="text-lg font-extrabold text-[#242424]">{detail.fullName}</h2>
              <button type="button" onClick={() => setDetail(null)} className="font-bold text-[#545454]">
                Close
              </button>
            </div>
            <div className="rounded-xl bg-[#F8F8F8] p-3 space-y-1">
              <p>Email: {detail.email || '—'}</p>
              <p>Phone: {detail.phone}</p>
              <p>Loyalty Points: {detail.loyaltyPoints}</p>
            </div>
            <div>
              <p className="font-bold text-[#242424] mb-1">Addresses ({detail.addresses?.length || 0})</p>
              {(detail.addresses || []).map((a: any) => (
                <div key={a.id} className="rounded-xl border border-[#EBEBEB] p-2.5 mb-2">
                  <p className="font-bold">{a.label}</p>
                  <p className="text-[#545454]">{a.line1}, {a.city}, {a.state} {a.postalCode}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="font-bold text-[#242424] mb-1">Recent Orders ({detail.orders?.length || 0})</p>
              {(detail.orders || []).map((o: any) => (
                <div key={o.id} className="flex justify-between border-b border-[#EBEBEB] py-1.5">
                  <span className="font-bold">{o.orderNumber}</span>
                  <span>₹{o.grandTotal} · {o.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
