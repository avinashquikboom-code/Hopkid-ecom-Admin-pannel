import React, { useEffect, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

const STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [nextStatus, setNextStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const qs = new URLSearchParams();
      if (search) qs.set('search', search);
      if (statusFilter) qs.set('status', statusFilter);
      const res = await ecommerceAdminApi.getOrders(qs.toString());
      setOrders(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    }
  };

  useEffect(() => {
    void load();
  }, [statusFilter]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await ecommerceAdminApi.updateOrderStatus(selected.id, {
        status: nextStatus,
        internalNotes: notes,
      });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[#242424]">Orders Management</h1>
          <p className="text-xs text-[#545454]">Track orders, enforce lifecycle transitions, and print invoices.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or customer"
            className="h-10 rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 text-xs font-semibold"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 text-xs font-bold"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button type="button" onClick={() => void load()} className="h-10 rounded-xl bg-[#3BA38B] px-4 text-xs font-bold text-white">
            Filter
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
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEBEB]">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-[#EBF7F4]/40">
                <td className="px-4 py-3 font-bold text-[#242424]">{o.orderNumber}</td>
                <td className="px-4 py-3 text-[#545454]">{o.customer?.fullName || 'Guest'}</td>
                <td className="px-4 py-3 text-[#545454]">{o.channel}</td>
                <td className="px-4 py-3 font-bold text-[#242424]">₹{o.grandTotal}</td>
                <td className="px-4 py-3">{o.paymentStatus}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#EBF7F4] px-2.5 py-1 text-[11px] font-bold text-[#057A70]">
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(o);
                      setNextStatus(o.status);
                      setNotes(o.internalNotes || '');
                    }}
                    className="rounded-lg border border-[#EBEBEB] px-3 py-1 font-bold hover:bg-[#EBF7F4]"
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-3">
              <h2 className="text-lg font-extrabold text-[#242424]">{selected.orderNumber}</h2>
              <button type="button" onClick={() => setSelected(null)} className="font-bold text-[#545454]">
                Close
              </button>
            </div>
            <div className="rounded-xl bg-[#F8F8F8] p-3 space-y-1">
              <p className="font-bold text-[#242424]">Customer: {selected.customer?.fullName || 'Guest'}</p>
              <p className="text-[#545454]">Invoice: {selected.invoice?.invoiceNumber || 'Pending'}</p>
              <p className="text-[#545454]">Total: ₹{selected.grandTotal}</p>
            </div>
            <div className="space-y-1.5">
              <p className="font-bold text-[#242424]">Items</p>
              {(selected.items || []).map((it: any) => (
                <div key={it.id} className="flex justify-between border-b border-[#EBEBEB] py-1.5">
                  <span>{it.productName} × {it.quantity}</span>
                  <span className="font-bold">₹{it.lineTotal}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleUpdate} className="space-y-3 pt-2">
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-bold"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <textarea
                placeholder="Internal admin notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => window.print()} className="flex-1 rounded-xl border border-[#EBEBEB] py-2.5 font-bold">
                  Print Invoice
                </button>
                <button type="submit" className="flex-1 rounded-xl bg-[#3BA38B] py-2.5 font-bold text-white">
                  Update Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
