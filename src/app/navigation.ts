import type { HopkidIconName } from '@/shared/components/HopkidIcon';

interface NavSubItem {
  label: string;
  to: string;
}

export interface NavItem {
  id: string;
  label: string;
  iconName: HopkidIconName;
  to?: string;
  badge?: string;
  permission?: string;
  children?: NavSubItem[];
}

/** Sidebar entries. Each permission must match the route guard in ./router.tsx. */
export const NAV_GROUPS: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        iconName: 'dashboard',
        to: '/',
        permission: 'dashboard.view',
      },
      {
        id: 'orders',
        label: 'Orders',
        iconName: 'orders',
        to: '/orders',
        permission: 'orders.view',
      },
      {
        id: 'returns',
        label: 'Returns & Refunds',
        iconName: 'returns',
        to: '/returns',
        permission: 'orders.view',
      },
    ],
  },
  {
    title: 'Catalog',
    items: [
      {
        id: 'products',
        label: 'Products',
        iconName: 'products',
        permission: 'products.view',
        children: [
          { label: 'All Products', to: '/products' },
          { label: 'Size & Color Attributes', to: '/products/attributes' },
        ],
      },
      {
        id: 'categories',
        label: 'Categories',
        iconName: 'categories',
        to: '/categories',
        permission: 'categories.view',
      },
      {
        id: 'brands',
        label: 'Brands',
        iconName: 'brands',
        to: '/brands',
        permission: 'categories.view',
      },
      {
        id: 'size-guides',
        label: 'Size Guides',
        iconName: 'categories',
        to: '/size-guides',
        permission: 'categories.view',
      },
      {
        id: 'inventory',
        label: 'Inventory',
        iconName: 'inventory',
        to: '/inventory',
        permission: 'inventory.view',
      },
    ],
  },
  {
    title: 'Marketing and storefront',
    items: [
      {
        id: 'customers',
        label: 'Customers',
        iconName: 'customers',
        to: '/customers',
        permission: 'customers.view',
      },
      {
        id: 'marketing',
        label: 'Marketing',
        iconName: 'marketing',
        permission: 'marketing.view',
        children: [
          { label: 'Campaigns', to: '/marketing/campaigns' },
          { label: 'Email & Push', to: '/marketing/notifications' },
        ],
      },
      {
        id: 'discounts',
        label: 'Discounts & Coupons',
        iconName: 'discounts',
        to: '/discounts',
        permission: 'coupons.view',
      },
      {
        id: 'banners',
        label: 'Banners & Sliders',
        iconName: 'banners',
        to: '/banners',
        permission: 'marketing.view',
      },
    ],
  },
  {
    title: 'Store',
    items: [
      {
        id: 'delivery-partners',
        label: 'Delivery Partners',
        iconName: 'orders',
        to: '/delivery-partners',
      },
      {
        id: 'reports',
        label: 'Reports & Analytics',
        iconName: 'reports',
        permission: 'reports.view',
        children: [
          { label: 'Sales Reports', to: '/reports/sales' },
          { label: 'Customer Insights', to: '/reports/customers' },
        ],
      },
      {
        id: 'users',
        label: 'Users & Roles',
        iconName: 'users',
        to: '/users',
        permission: 'users.view',
      },
    ],
  },
  {
    title: 'Settings',
    items: [
      {
        id: 'integrations',
        label: 'Integrations',
        iconName: 'plug',
        to: '/integrations',
        permission: 'integrations.view',
      },
      {
        id: 'data-reset',
        label: 'Data Reset',
        iconName: 'database',
        to: '/data-reset',
        permission: 'data_reset.view',
      },
      {
        id: 'audit-logs',
        label: 'Audit Logs',
        iconName: 'auditLogs',
        to: '/audit-logs',
        permission: 'audit_logs.view',
      },
      {
        id: 'settings',
        label: 'Store Settings',
        iconName: 'settings',
        permission: 'store_settings.view',
        children: [
          { label: 'Store General', to: '/settings/general' },
          { label: 'Payments & GST', to: '/settings/payments' },
          { label: 'Shipping Zones', to: '/settings/shipping' },
        ],
      },
    ],
  },
];
