import { ecommerceAdminApi } from './ecommerceAdminApi';
import type { DashboardData, DateRangeKey, SalesPoint } from '../types/dashboard';

const SALES_SERIES_BY_RANGE: Record<
  DateRangeKey,
  { total: string; growth: string; comparison: string; points: SalesPoint[] }
> = {
  '7d': {
    total: '₹3,42,180',
    growth: '+14.2%',
    comparison: 'vs previous 7 days',
    points: [
      { date: 'Nov 16', sales: 38200, orders: 64 },
      { date: 'Nov 17', sales: 44500, orders: 72 },
      { date: 'Nov 18', sales: 41900, orders: 69 },
      { date: 'Nov 19', sales: 51200, orders: 84 },
      { date: 'Nov 20', sales: 49800, orders: 81 },
      { date: 'Nov 21', sales: 56400, orders: 92 },
      { date: 'Nov 22', sales: 60180, orders: 98 },
    ],
  },
  '30d': {
    total: '₹12,84,560',
    growth: '+18.6%',
    comparison: 'vs previous 30 days',
    points: [
      { date: 'Oct 24', sales: 28000, orders: 52 },
      { date: 'Oct 28', sales: 34500, orders: 61 },
      { date: 'Nov 01', sales: 31200, orders: 58 },
      { date: 'Nov 05', sales: 42800, orders: 78 },
      { date: 'Nov 09', sales: 39400, orders: 71 },
      { date: 'Nov 13', sales: 52100, orders: 94 },
      { date: 'Nov 17', sales: 48600, orders: 89 },
      { date: 'Nov 20', sales: 61500, orders: 112 },
      { date: 'Nov 22', sales: 68400, orders: 124 },
    ],
  },
  '90d': {
    total: '₹36,92,410',
    growth: '+22.4%',
    comparison: 'vs previous 90 days',
    points: [
      { date: 'Sep W1', sales: 245000, orders: 430 },
      { date: 'Sep W3', sales: 284000, orders: 495 },
      { date: 'Oct W1', sales: 312000, orders: 540 },
      { date: 'Oct W3', sales: 368000, orders: 642 },
      { date: 'Nov W1', sales: 425000, orders: 745 },
      { date: 'Nov W3', sales: 489000, orders: 860 },
    ],
  },
  '1y': {
    total: '₹1,48,60,900',
    growth: '+29.1%',
    comparison: 'vs previous year',
    points: [
      { date: 'Jan', sales: 820000, orders: 1410 },
      { date: 'Mar', sales: 960000, orders: 1650 },
      { date: 'May', sales: 1120000, orders: 1920 },
      { date: 'Jul', sales: 1240000, orders: 2140 },
      { date: 'Sep', sales: 1380000, orders: 2390 },
      { date: 'Nov', sales: 1580000, orders: 2740 },
    ],
  },
};

export function getDemoDashboardData(range: DateRangeKey = '30d'): DashboardData {
  const salesRange = SALES_SERIES_BY_RANGE[range];

  return {
    kpis: [
      {
        id: 'sales',
        label: 'Total Sales',
        value: '₹12,84,560',
        growth: '+18.6%',
        isPositive: true,
        subtitle: 'vs last 30 days',
        sparkline: [
          { value: 24 },
          { value: 32 },
          { value: 29 },
          { value: 44 },
          { value: 41 },
          { value: 56 },
          { value: 68 },
        ],
      },
      {
        id: 'orders',
        label: 'Total Orders',
        value: '2,418',
        growth: '+12.4%',
        isPositive: true,
        subtitle: 'vs last 30 days',
        sparkline: [
          { value: 18 },
          { value: 22 },
          { value: 27 },
          { value: 25 },
          { value: 34 },
          { value: 39 },
          { value: 46 },
        ],
      },
      {
        id: 'customers',
        label: 'Total Customers',
        value: '8,965',
        growth: '+21.3%',
        isPositive: true,
        subtitle: 'vs last 30 days',
        sparkline: [
          { value: 14 },
          { value: 20 },
          { value: 24 },
          { value: 31 },
          { value: 35 },
          { value: 44 },
          { value: 52 },
        ],
      },
      {
        id: 'products',
        label: 'Total Products',
        value: '1,356',
        growth: '+8.9%',
        isPositive: true,
        subtitle: 'vs last 30 days',
        sparkline: [
          { value: 30 },
          { value: 31 },
          { value: 33 },
          { value: 32 },
          { value: 36 },
          { value: 38 },
          { value: 42 },
        ],
      },
    ],
    salesTotal: salesRange.total,
    salesGrowth: salesRange.growth,
    salesComparisonText: salesRange.comparison,
    salesSeries: salesRange.points,
    totalOrdersCount: 2418,
    orderStatuses: [
      { name: 'Delivered', count: 1642, percentage: 67.9, color: 'var(--color-brand)' },
      { name: 'Processing', count: 342, percentage: 14.1, color: 'var(--color-berry)' },
      { name: 'Shipped', count: 244, percentage: 10.1, color: '#3B82F6' },
      { name: 'Pending', count: 132, percentage: 5.5, color: '#22C55E' },
      { name: 'Cancelled', count: 58, percentage: 2.4, color: '#CECAF5' },
    ],
    inventory: [
      {
        id: 'inv-1',
        name: 'Boys Dino Print T-Shirt',
        sku: 'HK-BTS-102',
        status: 'In Stock',
        quantity: 124,
        colorSwatch: 'bg-[#E7F8EA]',
        iconName: 'tshirt',
      },
      {
        id: 'inv-2',
        name: 'Girls Frill Dress',
        sku: 'HK-GFD-098',
        status: 'Low Stock',
        quantity: 18,
        colorSwatch: 'bg-[#FFE4D4]',
        iconName: 'dress',
      },
      {
        id: 'inv-3',
        name: 'Baby Romper Set',
        sku: 'HK-BRS-076',
        status: 'Out of Stock',
        quantity: 0,
        colorSwatch: 'bg-[#F1F3CD]',
        iconName: 'baby',
      },
    ],
    recentOrders: [
      {
        id: '#HPK2418',
        customerName: 'Priya Sharma',
        customerInitials: 'PS',
        avatarBg: 'bg-mint-strong text-brand',
        amount: '₹2,499',
        status: 'Delivered',
        date: 'Nov 22, 2026',
      },
      {
        id: '#HPK2417',
        customerName: 'Rohan Mehta',
        customerInitials: 'RM',
        avatarBg: 'bg-mint text-[#2563EB]',
        amount: '₹1,299',
        status: 'Shipped',
        date: 'Nov 22, 2026',
      },
      {
        id: '#HPK2416',
        customerName: 'Neha Patel',
        customerInitials: 'NP',
        avatarBg: 'bg-[#FFE4D4] text-berry',
        amount: '₹3,499',
        status: 'Processing',
        date: 'Nov 21, 2026',
      },
      {
        id: '#HPK2415',
        customerName: 'Amit Desai',
        customerInitials: 'AD',
        avatarBg: 'bg-[#E7F8EA] text-[#16A34A]',
        amount: '₹1,899',
        status: 'Delivered',
        date: 'Nov 21, 2026',
      },
    ],
    topProducts: [
      {
        id: 'tp-1',
        rank: 1,
        name: 'Boys Hoodie Sweatshirt',
        variant: 'Purple',
        sold: 652,
        price: '₹799',
        bgTint: 'bg-mint-strong',
        iconName: 'tshirt',
      },
      {
        id: 'tp-2',
        rank: 2,
        name: 'Girls Frill Dress',
        variant: 'Pink',
        sold: 489,
        price: '₹899',
        bgTint: 'bg-[#FFE4D4]',
        iconName: 'dress',
      },
      {
        id: 'tp-3',
        rank: 3,
        name: 'Baby Romper Set',
        variant: 'Beige',
        sold: 418,
        price: '₹639',
        bgTint: 'bg-[#F1F3CD]',
        iconName: 'baby',
      },
    ],
    todayStats: [
      {
        id: 'orders',
        label: 'Orders',
        value: '86',
        bgClass: 'bg-mint',
        iconBgClass: 'bg-white',
        iconColorClass: 'text-brand',
      },
      {
        id: 'sales',
        label: 'Sales',
        value: '₹48,320',
        bgClass: 'bg-[#FFE4D4]',
        iconBgClass: 'bg-white',
        iconColorClass: 'text-berry',
      },
      {
        id: 'new_customers',
        label: 'New Customers',
        value: '37',
        bgClass: 'bg-mint',
        iconBgClass: 'bg-white',
        iconColorClass: 'text-[#2563EB]',
      },
      {
        id: 'returning',
        label: 'Returning',
        value: '24',
        bgClass: 'bg-[#E7F8EA]',
        iconBgClass: 'bg-white',
        iconColorClass: 'text-[#16A34A]',
      },
    ],
  };
}

export async function fetchDashboardData(range: DateRangeKey = '30d'): Promise<DashboardData> {
  const res = await ecommerceAdminApi.getDashboard(range);
  const apiData = res.data;
  const m = apiData.metrics;
  const base = getDemoDashboardData(range);

  const formatInr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  return {
    ...base,
    kpis: [
      { ...base.kpis[0], label: 'Total Sales', value: formatInr(m.totalSales) },
      { ...base.kpis[1], label: 'Total Orders', value: String(m.totalOrders) },
      { ...base.kpis[2], label: 'Total Customers', value: String(m.totalCustomers) },
      {
        ...base.kpis[3],
        label: 'Active Products',
        value: `${m.activeProducts}/${m.totalProducts}`,
      },
    ],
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
      { name: 'Pending', count: m.pendingOrders, percentage: m.totalOrders ? Math.round((m.pendingOrders / m.totalOrders) * 100) : 0, color: 'var(--color-sunshine)' },
      { name: 'Processing', count: m.processingOrders, percentage: m.totalOrders ? Math.round((m.processingOrders / m.totalOrders) * 100) : 0, color: 'var(--color-brand)' },
      { name: 'Delivered', count: m.deliveredOrders, percentage: m.totalOrders ? Math.round((m.deliveredOrders / m.totalOrders) * 100) : 0, color: '#22C55E' },
      { name: 'Cancelled', count: m.cancelledOrders, percentage: m.totalOrders ? Math.round((m.cancelledOrders / m.totalOrders) * 100) : 0, color: '#DB1215' },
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
        avatarBg: 'var(--color-mint)',
        amount: formatInr(o.grandTotal),
        status: (o.status === 'DELIVERED'
          ? 'Delivered'
          : o.status === 'SHIPPED'
            ? 'Shipped'
            : o.status === 'CANCELLED'
              ? 'Cancelled'
              : o.status === 'PENDING'
                ? 'Pending'
                : 'Processing') as any,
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
      bgTint: 'var(--color-mint)',
      iconName: 'tshirt' as const,
    })),
    inventory: (apiData.lowStockAlerts || []).map((inv: any) => ({
      id: inv.variantId || inv.sku,
      sku: inv.sku,
      name: inv.productName,
      quantity: Number(inv.quantityOnHand || 0),
      status: inv.quantityOnHand <= 0 ? 'Out of Stock' : 'Low Stock',
    })),
    todayStats: [
      { ...base.todayStats[0], label: 'Orders', value: String(m.totalOrders) },
      { ...base.todayStats[1], label: 'Revenue', value: formatInr(m.revenue) },
      { ...base.todayStats[2], label: 'New Customers', value: String(m.newCustomers) },
      { ...base.todayStats[3], label: 'Low Stock', value: String(m.lowStockProducts) },
    ],
  };
}
