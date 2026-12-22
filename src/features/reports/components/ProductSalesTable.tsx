import React from 'react';
import { RiSearchLine } from '@remixicon/react';

interface ProductSalesTableProps {
  prodMeta: { page: number; totalPages: number; total: number };
  prodSearch: string;
  setProdSearch: React.Dispatch<React.SetStateAction<string>>;
  setProdPage: React.Dispatch<React.SetStateAction<number>>;
  products: any[];
  prodPage: number;
}

export const ProductSalesTable: React.FC<ProductSalesTableProps> = ({
  prodMeta,
  prodSearch,
  setProdSearch,
  setProdPage,
  products,
  prodPage,
}) => (
  <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
      <h2 className="text-sm font-extrabold text-ink">Top-Selling Products ({prodMeta.total})</h2>
      <div className="relative w-64">
        <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
        <input
          value={prodSearch}
          onChange={(e) => {
            setProdSearch(e.target.value);
            setProdPage(1);
          }}
          placeholder="Search product or SKU..."
          className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-xs"
        />
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-line bg-surface text-[11px] font-bold uppercase text-ink-muted">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Units Sold</th>
            <th className="px-4 py-3">Gross Revenue</th>
            <th className="px-4 py-3">Discounts</th>
            <th className="px-4 py-3">Net Revenue</th>
            <th className="px-4 py-3">Orders</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {products.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-6 text-center text-ink-muted">
                No product sales found.
              </td>
            </tr>
          ) : (
            products.map((p) => (
              <tr key={p.productId}>
                <td className="px-4 py-3 font-bold text-ink">{p.productName}</td>
                <td className="px-4 py-3 font-mono text-ink-muted">{p.sku}</td>
                <td className="px-4 py-3 text-ink-muted">{p.categoryName}</td>
                <td className="px-4 py-3 font-bold">{p.unitsSold}</td>
                <td className="px-4 py-3">₹{Number(p.grossRevenue).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-amber-700">
                  ₹{Number(p.discounts).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 font-extrabold text-brand-dark">
                  ₹{Number(p.netRevenue).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3">{p.orders}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
    <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs">
      <span className="text-ink-muted">
        Page {prodMeta.page} of {prodMeta.totalPages || 1}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={prodPage <= 1}
          onClick={() => setProdPage((p) => p - 1)}
          className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
        >
          Prev
        </button>
        <button
          type="button"
          disabled={prodPage >= (prodMeta.totalPages || 1)}
          onClick={() => setProdPage((p) => p + 1)}
          className="rounded-lg border border-line px-3 py-1 font-bold disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  </div>
);
