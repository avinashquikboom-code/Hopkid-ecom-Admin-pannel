import React from 'react';
import { RiSearchLine } from '@remixicon/react';

interface CustomerFiltersProps {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  statusFilter: string;
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;
  typeFilter: string;
  setTypeFilter: React.Dispatch<React.SetStateAction<string>>;
  regStartDate: string;
  setRegStartDate: React.Dispatch<React.SetStateAction<string>>;
  sortBy: string;
  setSortBy: React.Dispatch<React.SetStateAction<string>>;
}

export const CustomerFilters: React.FC<CustomerFiltersProps> = ({
  search,
  setSearch,
  setPage,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  regStartDate,
  setRegStartDate,
  sortBy,
  setSortBy,
}) => (
  <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs md:grid-cols-12">
    <div className="relative md:col-span-4">
      <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder="Search name, email, phone, customer ID..."
        className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-medium"
      />
    </div>
    <div className="md:col-span-2">
      <select
        value={statusFilter}
        onChange={(e) => {
          setStatusFilter(e.target.value);
          setPage(1);
        }}
        className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
      >
        <option value="">All Statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="INACTIVE">Inactive</option>
      </select>
    </div>
    <div className="md:col-span-2">
      <select
        value={typeFilter}
        onChange={(e) => {
          setTypeFilter(e.target.value);
          setPage(1);
        }}
        className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
      >
        <option value="">All Segments</option>
        <option value="NEW">New Customers (30d)</option>
        <option value="REPEAT">Repeat Customers</option>
        <option value="WITH_ORDERS">With Orders</option>
        <option value="WITHOUT_ORDERS">Without Orders</option>
        <option value="INACTIVE">Inactive</option>
      </select>
    </div>
    <div className="md:col-span-2">
      <input
        type="date"
        value={regStartDate}
        onChange={(e) => {
          setRegStartDate(e.target.value);
          setPage(1);
        }}
        className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium"
      />
    </div>
    <div className="md:col-span-2">
      <select
        value={sortBy}
        onChange={(e) => {
          setSortBy(e.target.value);
          setPage(1);
        }}
        className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium"
      >
        <option value="newest">Newest Customers</option>
        <option value="oldest">Oldest Customers</option>
        <option value="highest_spending">Highest Spending</option>
        <option value="most_orders">Most Orders</option>
        <option value="most_loyalty">Most Loyalty Points</option>
        <option value="recently_active">Recently Active</option>
      </select>
    </div>
  </div>
);
