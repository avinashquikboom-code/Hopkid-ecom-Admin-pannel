import React from 'react';
import type { Table } from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import { RiShoppingBag3Line, RiArrowUpSLine, RiArrowDownSLine } from '@remixicon/react';
import { type OrderRow } from '../lib/orders';

interface OrderTableProps {
  table: Table<OrderRow>;
  toggleSort: (field: 'orderNumber' | 'status' | 'grandTotal' | 'createdAt') => void;
  sortBy: 'orderNumber' | 'status' | 'grandTotal' | 'createdAt';
  sortOrder: 'asc' | 'desc';
  loading: boolean;
  orders: OrderRow[];
}

export const OrderTable: React.FC<OrderTableProps> = ({
  table,
  toggleSort,
  sortBy,
  sortOrder,
  loading,
  orders,
}) => (
  <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs lg:block">
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[880px] text-left text-xs">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} className="border-b border-line bg-surface text-ink-muted uppercase">
              {hg.headers.map((header) => {
                const colId = header.column.id;
                const sortable = ['orderNumber', 'createdAt', 'grandTotal', 'status'].includes(
                  colId,
                );
                return (
                  <th key={header.id} className="px-3 xl:px-4 py-3 font-semibold whitespace-nowrap">
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(colId as any)}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sortBy === colId &&
                          (sortOrder === 'asc' ? (
                            <RiArrowUpSLine className="h-3.5 w-3.5" />
                          ) : (
                            <RiArrowDownSLine className="h-3.5 w-3.5" />
                          ))}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-line">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td colSpan={10} className="px-4 py-4">
                  <div className="h-4 w-full rounded bg-slate-100" />
                </td>
              </tr>
            ))
          ) : orders.length === 0 ? (
            <tr>
              <td colSpan={10} className="px-4 py-12 text-center">
                <RiShoppingBag3Line className="mx-auto h-10 w-10 text-[#949494]" />
                <p className="mt-2 font-brand text-base font-bold text-ink">No orders found</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Orders placed on the Website, Customer App, or POS will appear here automatically.
                </p>
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-mint/40">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 xl:px-4 py-3 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
