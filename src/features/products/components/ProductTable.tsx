import React from 'react';
import { RiEyeLine, RiEditLine, RiFileCopyLine, RiArchiveLine, RiBox3Line } from '@remixicon/react';
import { productsApi } from '../api/products.api';

interface ProductTableProps {
  products: any[];
  selectedIds: Record<string, boolean>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  loading: boolean;
  setDetailProduct: React.Dispatch<any>;
  canUpdate: boolean;
  openEditEditor: (id: string) => Promise<void>;
  canCreate: boolean;
  handleDuplicate: (id: string) => Promise<void>;
  canDelete: boolean;
  handleArchive: (p: any) => Promise<void>;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  selectedIds,
  setSelectedIds,
  loading,
  setDetailProduct,
  canUpdate,
  openEditEditor,
  canCreate,
  handleDuplicate,
  canDelete,
  handleArchive,
}) => (
  <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] text-left text-xs">
        <thead>
          <tr className="border-b border-line bg-surface font-bold text-ink-muted uppercase">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                checked={products.length > 0 && products.every((p) => selectedIds[p.id])}
                onChange={(e) => {
                  const next: Record<string, boolean> = {};
                  if (e.target.checked) products.forEach((p) => (next[p.id] = true));
                  setSelectedIds(next);
                }}
                className="h-4 w-4 accent-brand"
              />
            </th>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Barcode</th>
            <th className="px-4 py-3">Category / Brand</th>
            <th className="px-4 py-3">Price / MRP</th>
            <th className="px-4 py-3">Variants</th>
            <th className="px-4 py-3">Stock</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9]">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td colSpan={10} className="px-4 py-4">
                  <div className="h-4 w-full rounded bg-slate-100" />
                </td>
              </tr>
            ))
          ) : products.length === 0 ? (
            <tr>
              <td colSpan={10} className="px-4 py-12 text-center text-ink-muted">
                <RiBox3Line className="mx-auto mb-2 h-8 w-8 text-[#94A3B8]" />
                No products found.
              </td>
            </tr>
          ) : (
            products.map((p) => {
              const thumb = Array.isArray(p.images) ? p.images[0] : null;
              return (
                <tr key={p.id} className="hover:bg-brand/5">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedIds[p.id])}
                      onChange={(e) =>
                        setSelectedIds((prev) => ({ ...prev, [p.id]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-brand"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#94A3B8]">
                          <RiBox3Line className="h-4 w-4" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-ink">{p.name}</p>
                        <p className="text-[11px] text-ink-muted">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-ink-muted">{p.primarySku}</td>
                  <td className="px-4 py-3 font-mono text-ink-muted">{p.primaryBarcode}</td>
                  <td className="px-4 py-3 text-ink-muted">
                    <p>{p.category?.name || '—'}</p>
                    <p className="text-[11px] text-[#94A3B8]">{p.brand?.name || ''}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-ink">₹{p.basePrice}</p>
                    <p className="text-[11px] text-[#94A3B8] line-through">₹{p.mrp}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold">{p.variantCount}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-bold ${p.totalStock <= 0 ? 'text-rose-600' : p.totalStock <= 5 ? 'text-amber-600' : 'text-emerald-700'}`}
                    >
                      {p.totalStock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        p.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : p.status === 'DRAFT'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => productsApi.get(p.id).then((r) => setDetailProduct(r.data))}
                        title="View Details"
                        className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                      >
                        <RiEyeLine className="h-3.5 w-3.5" />
                      </button>
                      {canUpdate && (
                        <button
                          type="button"
                          onClick={() => void openEditEditor(p.id)}
                          title="Edit"
                          className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                        >
                          <RiEditLine className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canCreate && (
                        <button
                          type="button"
                          onClick={() => void handleDuplicate(p.id)}
                          title="Duplicate"
                          className="cursor-pointer rounded-lg border border-line p-1.5 hover:border-brand"
                        >
                          <RiFileCopyLine className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleArchive(p)}
                          title="Archive"
                          className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <RiArchiveLine className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  </div>
);
