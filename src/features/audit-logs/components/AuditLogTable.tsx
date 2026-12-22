import React from 'react';
import type { Table } from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import { RiFileList3Line, RiArrowUpSLine, RiArrowDownSLine } from '@remixicon/react';
import { type AuditLogRow } from '../lib/audit-logs';

interface AuditLogTableProps {
  table: Table<AuditLogRow>;
  toggleSort: (field: 'action' | 'module' | 'status' | 'createdAt') => void;
  sortBy: 'action' | 'module' | 'status' | 'createdAt';
  sortOrder: 'asc' | 'desc';
  loading: boolean;
  rows: AuditLogRow[];
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({
  table,
  toggleSort,
  sortBy,
  sortOrder,
  loading,
  rows,
}) => (
  <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs md:block">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr
              key={hg.id}
              className="border-b border-line bg-surface text-[11px] font-bold tracking-wider text-ink-muted uppercase"
            >
              {hg.headers.map((header) => {
                const colId = header.column.id;
                const sortable = ['createdAt', 'module', 'action', 'status'].includes(colId);
                return (
                  <th key={header.id} className="px-4 py-3">
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(colId as any)}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sortBy === colId &&
                          (sortOrder === 'asc' ? (
                            <RiArrowUpSLine className="h-3.5 w-3.5 text-brand" />
                          ) : (
                            <RiArrowDownSLine className="h-3.5 w-3.5 text-brand" />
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
        <tbody className="divide-y divide-[#F1F5F9]">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td colSpan={9} className="px-4 py-4">
                  <div className="h-4 w-full rounded bg-slate-100" />
                </td>
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-4 py-12 text-center">
                <RiFileList3Line className="mx-auto h-10 w-10 text-[#94A3B8]" />
                <p className="mt-2 font-brand text-base font-bold text-ink">No audit logs found</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Try adjusting your date range, user, module, or search filters.
                </p>
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-brand/5">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 align-middle">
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
