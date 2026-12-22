import { dashboardApi } from '../api/dashboard.api';
import type { DashboardData, DateRangeKey, KpiMetric, OrderBadgeStatus, TodayStat } from '../types';

const KPI_CARDS: Pick<KpiMetric, 'id' | 'label'>[] = [
  { id: 'sales', label: 'Total Sales' },
  { id: 'orders', label: 'Total Orders' },
  { id: 'customers', label: 'Total Customers' },
  { id: 'products', label: 'Active Products' },
];

const TODAY_CARDS: Omit<TodayStat, 'value'>[] = [
  {
    id: 'orders',
    label: 'Orders',
    bgClass: 'bg-mint',
    iconBgClass: 'bg-white',
    iconColorClass: 'text-brand',
  },
  {
    id: 'sales',
    label: 'Revenue',
    bgClass: 'bg-[#FFE4D4]',
    iconBgClass: 'bg-white',
    iconColorClass: 'text-berry',
  },
  {
    id: 'new_customers',
    label: 'New Customers',
    bgClass: 'bg-mint',
    iconBgClass: 'bg-white',
    iconColorClass: 'text-[#2563EB]',
  },
  {
    id: 'returning',
    label: 'Low Stock',
    bgClass: 'bg-[#E7F8EA]',
    iconBgClass: 'bg-white',
    iconColorClass: 'text-[#16A34A]',
  },
];

const withValues = <T extends object>(cards: T[], values: string[]) =>
  cards.map((card, index) => ({ ...card, value: values[index] }));

/** Shown until the API answers, and when it can't be reached. Never holds sample figures. */
export const EMPTY_DASHBOARD: DashboardData = {
  kpis: withValues(KPI_CARDS, ['—', '—', '—', '—']),
  salesTotal: '—',
  salesGrowth: '',
  salesComparisonText: '',
  salesSeries: [],
  totalOrdersCount: 0,
  orderStatuses: [],
  inventory: [],
  recentOrders: [],
  topProducts: [],
  todayStats: withValues(TODAY_CARDS, ['—', '—', '—', '—']),
};

const formatInr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const ORDER_BADGES: Record<string, OrderBadgeStatus> = {
  DELIVERED: 'Delivered',
  SHIPPED: 'Shipped',
  CANCELLED: 'Cancelled',
  PENDING: 'Pending',
};

export async function fetchDashboardData(range: DateRangeKey = '30d'): Promise<DashboardData> {
  const res = await dashboardApi.getDashboard(range);
  const apiData = res.data;
  const m = apiData.metrics;
  const share = (count: number) => (m.totalOrders ? Math.round((count / m.totalOrders) * 100) : 0);

  return {
    kpis: withValues(KPI_CARDS, [
      formatInr(m.totalSales),
      String(m.totalOrders),
      String(m.totalCustomers),
      `${m.activeProducts}/${m.totalProducts}`,
    ]),
    salesTotal: formatInr(m.revenue),
    salesGrowth: m.pendingPayments > 0 ? `Pending: ${formatInr(m.pendingPayments)}` : 'All Paid',
    salesComparisonText: `Range: ${range}`,
    salesSeries: (apiData.salesSeries || []).map((p: any) => ({
      date: p.date,
      sales: Number(p.sales || 0),
      orders: Number(p.orders || 0),
    })),
    totalOrdersCount: m.totalOrders,
    orderStatuses: [
      {
        name: 'Pending',
        count: m.pendingOrders,
        percentage: share(m.pendingOrders),
        color: 'var(--color-sunshine)',
      },
      {
        name: 'Processing',
        count: m.processingOrders,
        percentage: share(m.processingOrders),
        color: 'var(--color-brand)',
      },
      {
        name: 'Delivered',
        count: m.deliveredOrders,
        percentage: share(m.deliveredOrders),
        color: '#22C55E',
      },
      {
        name: 'Cancelled',
        count: m.cancelledOrders,
        percentage: share(m.cancelledOrders),
        color: '#DB1215',
      },
    ],
    recentOrders: (apiData.recentOrders || []).map((o: any) => {
      const name = o.customer?.fullName || 'Guest Customer';
      const initials = name
        .split(' ')
        .map((w: string) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      return {
        id: o.orderNumber || o.id,
        customerName: name,
        customerInitials: initials || 'GC',
        avatarBg: 'bg-mint text-brand',
        amount: formatInr(o.grandTotal),
        status: ORDER_BADGES[o.status] ?? 'Processing',
        date: new Date(o.createdAt).toLocaleDateString('en-IN'),
      };
    }),
    topProducts: (apiData.topProducts || []).map((p: any, idx: number) => ({
      id: p.sku || String(idx),
      rank: idx + 1,
      name: p.name,
      variant: p.sku,
      sold: Number(p.unitsSold || 0),
      price: formatInr(p.revenue),
      bgTint: 'bg-mint',
      iconName: 'tshirt' as const,
    })),
    inventory: (apiData.lowStockAlerts || []).map((inv: any) => ({
      id: inv.variantId || inv.sku,
      sku: inv.sku,
      name: inv.productName,
      quantity: Number(inv.quantityOnHand || 0),
      status: inv.quantityOnHand <= 0 ? 'Out of Stock' : 'Low Stock',
      colorSwatch: 'bg-mint',
      iconName: 'package',
    })),
    todayStats: withValues(TODAY_CARDS, [
      String(m.totalOrders),
      formatInr(m.revenue),
      String(m.newCustomers),
      String(m.lowStockProducts),
    ]),
  };
}
