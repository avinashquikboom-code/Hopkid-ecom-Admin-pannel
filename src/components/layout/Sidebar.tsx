import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { HopkidIcon, type HopkidIconName } from '../common/HopkidIcon';
import { useAdminAuth } from '../../context/AuthContext';
import { ecommerceAdminApi } from '../../services/ecommerceAdminApi';

interface NavSubItem {
  label: string;
  to: string;
}

interface NavItem {
  id: string;
  label: string;
  iconName: HopkidIconName;
  to?: string;
  badge?: string;
  permission?: string;
  children?: NavSubItem[];
}

const NAV_GROUPS: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      { id: 'dashboard', label: 'Dashboard', iconName: 'dashboard', to: '/', permission: 'dashboard.view' },
      { id: 'orders', label: 'Orders', iconName: 'orders', to: '/orders', permission: 'orders.view' },
      { id: 'returns', label: 'Returns & Refunds', iconName: 'returns', to: '/returns', permission: 'orders.view' },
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
      { id: 'categories', label: 'Categories', iconName: 'categories', to: '/categories', permission: 'categories.view' },
      { id: 'brands', label: 'Brands', iconName: 'brands', to: '/brands', permission: 'categories.view' },
      { id: 'inventory', label: 'Inventory', iconName: 'inventory', to: '/inventory', permission: 'inventory.view' },
    ],
  },
  {
    title: 'Marketing and storefront',
    items: [
      { id: 'customers', label: 'Customers', iconName: 'customers', to: '/customers', permission: 'customers.view' },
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
      { id: 'discounts', label: 'Discounts & Coupons', iconName: 'discounts', to: '/discounts', permission: 'coupons.view' },
      { id: 'banners', label: 'Banners & Sliders', iconName: 'banners', to: '/banners', permission: 'marketing.view' },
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
      { id: 'users', label: 'Users & Roles', iconName: 'users', to: '/users', permission: 'users.view' },
    ],
  },
  {
    title: 'Settings',
    items: [
      { id: 'integrations', label: 'Integrations', iconName: 'plug', to: '/integrations', permission: 'integrations.view' },
      { id: 'data-reset', label: 'Data Reset', iconName: 'database', to: '/data-reset', permission: 'data_reset.view' },
      { id: 'audit-logs', label: 'Audit Logs', iconName: 'auditLogs', to: '/audit-logs', permission: 'audit_logs.view' },
      {
        id: 'settings',
        label: 'Store Settings',
        iconName: 'settings',
        children: [
          { label: 'Store General', to: '/settings/general' },
          { label: 'Payments & GST', to: '/settings/payments' },
          { label: 'Shipping Zones', to: '/settings/shipping' },
        ],
      },
    ],
  },
];

interface SidebarProps {
  desktopOpen: boolean;
  onToggleDesktop: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  desktopOpen,
  onToggleDesktop,
  mobileOpen,
  onCloseMobile,
}) => {
  const { hasPermission } = useAdminAuth();
  const location = useLocation();
  const [liveOrdersCount, setLiveOrdersCount] = useState<number>(0);

  useEffect(() => {
    if (!hasPermission('orders.view')) return;
    let active = true;
    ecommerceAdminApi
      .getOrderStats()
      .then((res) => {
        if (!active || !res?.data) return;
        const count = Number(res.data.pendingOrders || 0);
        setLiveOrdersCount(count);
      })
      .catch(() => {
        if (active) setLiveOrdersCount(0);
      });
    return () => {
      active = false;
    };
  }, [hasPermission, location.pathname]);
  const isGroupActive = (item: NavItem) =>
    item.children?.some(
      (child) =>
        location.pathname === child.to ||
        (child.to !== '/' && location.pathname.startsWith(`${child.to}/`))
    ) ?? false;

  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const group of NAV_GROUPS) {
      for (const item of group.items) {
        if (item.children) {
          initial[item.id] = item.children.some(
            (child) =>
              location.pathname === child.to ||
              (child.to !== '/' && location.pathname.startsWith(`${child.to}/`))
          );
        }
      }
    }
    return initial;
  });

  useEffect(() => {
    setExpandedMenus((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const group of NAV_GROUPS) {
        for (const item of group.items) {
          if (
            item.children?.some(
              (child) =>
                location.pathname === child.to ||
                (child.to !== '/' && location.pathname.startsWith(`${child.to}/`))
            ) &&
            !next[item.id]
          ) {
            next[item.id] = true;
            changed = true;
          }
        }
      }
      return changed ? next : prev;
    });
  }, [location.pathname]);

  const toggleMenu = (menuId: string) => {
    setExpandedMenus((prev) => ({ ...prev, [menuId]: !prev[menuId] }));
  };

  const rowClass = (active: boolean) =>
    `relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-brand-dark focus-visible:outline-none ${
      active
        ? 'bg-mint font-extrabold text-brand-dark'
        : 'font-semibold text-ink-muted hover:bg-[#F5F5F5] hover:text-ink'
    }`;

  const activeBar = (
    <span className="absolute top-1.5 bottom-1.5 -left-3 w-1 rounded-r-full bg-brand" />
  );

  // `collapsed` is the desktop icon rail; the mobile drawer is always full width.
  const renderItem = (item: NavItem, collapsed: boolean) => {
    if (collapsed && item.children) {
      const groupActive = isGroupActive(item);

      return (
        <button
          key={item.id}
          type="button"
          title={item.label}
          aria-label={item.label}
          onClick={() => {
            setExpandedMenus((prev) => ({ ...prev, [item.id]: true }));
            onToggleDesktop();
          }}
          className={`cursor-pointer justify-center ${rowClass(groupActive)}`}
        >
          {groupActive && activeBar}
          <HopkidIcon name={item.iconName} active={groupActive} className="h-5 w-5 shrink-0" />
        </button>
      );
    }

    if (item.children) {
      const groupActive = isGroupActive(item);
      const isOpen = Boolean(expandedMenus[item.id]);

      return (
        <div key={item.id}>
          <div
            className={`flex items-center rounded-lg transition-colors ${
              groupActive
                ? 'bg-mint/60 font-extrabold text-brand-dark'
                : 'font-semibold text-ink-muted hover:bg-[#F5F5F5] hover:text-ink'
            }`}
          >
            {item.to ? (
              <NavLink
                to={item.to}
                onClick={onCloseMobile}
                className="flex flex-1 items-center gap-3 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand-dark focus-visible:outline-none"
              >
                <HopkidIcon name={item.iconName} active={groupActive} className="h-[18px] w-[18px] shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
              </NavLink>
            ) : (
              <button
                type="button"
                onClick={() => toggleMenu(item.id)}
                aria-expanded={isOpen}
                className="flex flex-1 cursor-pointer items-center gap-3 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand-dark focus-visible:outline-none"
              >
                <HopkidIcon name={item.iconName} active={groupActive} className="h-[18px] w-[18px] shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
              </button>
            )}
            <button
              type="button"
              aria-expanded={isOpen}
              aria-label={isOpen ? `Collapse ${item.label} menu` : `Expand ${item.label} menu`}
              onClick={(event) => {
                event.stopPropagation();
                toggleMenu(item.id);
              }}
              className="mr-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-brand-dark focus-visible:outline-none"
            >
              <HopkidIcon
                name="chevronDown"
                className={`h-4 w-4 opacity-70 transition-transform duration-200 ${
                  isOpen ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>
          </div>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
              isOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <div className="mt-0.5 ml-[21px] space-y-0.5 border-l border-[#E4E4E4] pl-3">
                {item.children.map((sub) => (
                  <NavLink
                    key={sub.to}
                    to={sub.to}
                    end
                    onClick={onCloseMobile}
                    className={({ isActive }) => `${rowClass(isActive)} !py-1.5 !text-[13px]`}
                  >
                    {sub.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <NavLink
        key={item.id}
        to={item.to || '/'}
        end={item.to === '/'}
        onClick={onCloseMobile}
        title={collapsed ? item.label : undefined}
        aria-label={collapsed ? item.label : undefined}
        className={({ isActive }) => `${rowClass(isActive)} ${collapsed ? 'justify-center' : ''}`}
      >
        {({ isActive }) => (
          <>
            {isActive && activeBar}
            <HopkidIcon name={item.iconName} active={isActive} className={`shrink-0 ${collapsed ? 'h-5 w-5' : 'h-[18px] w-[18px]'}`} />
            {!collapsed && <span className="flex-1">{item.label}</span>}
            {(() => {
              const badge =
                item.id === 'orders'
                  ? liveOrdersCount > 0
                    ? String(liveOrdersCount)
                    : undefined
                  : item.badge;
              if (!badge) return null;
              return collapsed ? (
                <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-berry" />
              ) : (
                <span className="rounded-full bg-berry px-2 py-0.5 text-[11px] leading-none font-bold text-white">
                  {badge}
                </span>
              );
            })()}
          </>
        )}
      </NavLink>
    );
  };

  const renderSidebar = (collapsed: boolean) => (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-line bg-white select-none ${
        collapsed ? 'w-[72px]' : 'w-[250px]'
      }`}
    >
      <div className={`relative flex h-[68px] shrink-0 items-center justify-center ${collapsed ? 'px-2' : 'px-5'}`}>
        <NavLink to="/" onClick={onCloseMobile} aria-label="Hopkid dashboard">
          <img src="/hopkid-wordmark.png" alt="Hopkid" className={`h-auto ${collapsed ? 'w-14' : 'w-32'}`} />
        </NavLink>

        <button
          type="button"
          onClick={onCloseMobile}
          className="absolute top-3 right-2 rounded-lg p-1.5 text-ink-muted hover:bg-[#F5F5F5] lg:hidden"
          aria-label="Close sidebar"
        >
          <HopkidIcon name="close" className="h-5 w-5" />
        </button>
      </div>

      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 pb-6">
        {NAV_GROUPS.map((group) => {
          const allowedItems = group.items.filter((item) => hasPermission(item.permission));
          if (allowedItems.length === 0) return null;
          return (
            <div
              key={group.title ?? 'main'}
              className={`space-y-0.5 first:mt-1 ${
                collapsed ? 'mt-2 border-t border-line pt-2 first:border-t-0 first:pt-0' : 'mt-5'
              }`}
            >
              {group.title && !collapsed && (
                <p className="px-3 pb-1.5 text-xs font-bold text-[#8A8A8A]">{group.title}</p>
              )}
              {allowedItems.map((item) => renderItem(item, collapsed))}
            </div>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <>
      <div
        className={`hidden transition-[width] duration-200 motion-reduce:transition-none lg:block lg:shrink-0 ${
          desktopOpen ? 'lg:w-[250px]' : 'lg:w-[72px]'
        }`}
      >
        <div className="fixed inset-y-0 left-0 z-30">
          {renderSidebar(!desktopOpen)}
          <button
            type="button"
            onClick={onToggleDesktop}
            aria-label={desktopOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-expanded={desktopOpen}
            className="absolute top-[54px] -right-3.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#D9D9D9] bg-white text-brand-dark shadow-sm hover:bg-mint focus-visible:ring-2 focus-visible:ring-brand-dark focus-visible:outline-none"
          >
            <HopkidIcon
              name="chevronRight"
              className={`h-4 w-4 ${desktopOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">{renderSidebar(false)}</div>
        </div>
      )}
    </>
  );
};
