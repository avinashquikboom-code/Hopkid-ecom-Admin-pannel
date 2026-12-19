import React, { useEffect, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

export const InventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState<any | null>(null);
  const [newQty, setNewQty] = useState('0');
  const [note, setNote] = useState('');

  const load = async () => {
    try {
      const [inv, mov] = await Promise.all([
        ecommerceAdminApi.getInventory(),
        ecommerceAdminApi.getInventoryMovements(),
      ]);
      setInventory(inv.data || []);
      setMovements(mov.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inventory.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const submitAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjusting) return;
    try {
      await ecommerceAdminApi.adjustInventory({
        warehouseId: adjusting.warehouseId,
        variantId: adjusting.variantId,
        newQuantity: Number(newQty),
        note,
      });
      setAdjusting(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Adjustment failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs">
        <h1 className="text-2xl font-extrabold text-[#242424]">Inventory & Stock Control</h1>
        <p className="text-xs text-[#545454]">Real-time stock levels and audit movement trail across warehouses.</p>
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
              <th className="px-4 py-3">Product / Variant</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">On Hand</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEBEB]">
            {inventory.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-bold text-[#242424]">
                  {row.variant?.product?.name} ({row.variant?.title})
                </td>
                <td className="px-4 py-3 text-[#545454]">{row.variant?.sku}</td>
                <td className="px-4 py-3 text-[#545454]">{row.warehouse?.name}</td>
                <td className="px-4 py-3 font-extrabold text-[#057A70]">{row.quantityOnHand}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setAdjusting(row);
                      setNewQty(String(row.quantityOnHand));
                      setNote('');
                    }}
                    className="rounded-lg border border-[#EBEBEB] px-3 py-1 font-bold hover:bg-[#EBF7F4]"
                  >
                    Adjust Stock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs">
        <h2 className="mb-3 text-base font-extrabold text-[#242424]">Recent Stock Movements</h2>
        <div className="space-y-2 text-xs">
          {movements.slice(0, 10).map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-xl bg-[#F8F8F8] px-3 py-2">
              <span className="font-bold text-[#242424]">
                {m.type} · {m.variant?.sku} ({m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta})
              </span>
              <span className="text-[#545454]">Balance: {m.balanceAfter}</span>
            </div>
          ))}
        </div>
      </div>

      {adjusting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={submitAdjustment} className="w-full max-w-sm rounded-2xl bg-white p-6 space-y-3 shadow-xl text-xs">
            <h3 className="text-base font-extrabold text-[#242424]">Adjust Stock ({adjusting.variant?.sku})</h3>
            <input
              type="number"
              min={0}
              required
              value={newQty}
              onChange={(e) => setNewQty(e.target.value)}
              className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-bold"
            />
            <input
              placeholder="Adjustment reason"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setAdjusting(null)} className="flex-1 rounded-xl border border-[#EBEBEB] py-2.5 font-bold">
                Cancel
              </button>
              <button type="submit" className="flex-1 rounded-xl bg-[#3BA38B] py-2.5 font-bold text-white">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
