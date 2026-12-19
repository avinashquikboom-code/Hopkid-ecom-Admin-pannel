import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { HopkidIcon, type HopkidIconName } from '../common/HopkidIcon';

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
  children?: NavSubItem[];
}

const NAV_GROUPS: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      { id: 'dashboard', label: 'Dashboard', iconName: 'dashboard', to: '/' },
      { id: 'orders', label: 'Orders', iconName: 'orders', to: '/orders', badge: '12' },
      { id: 'returns', label: 'Returns & Refunds', iconName: 'returns', to: '/returns' },
    ],
  },
  {
    title: 'Catalog',
    items: [
      {
        id: 'products',
        label: 'Products',
        iconName: 'products',
        children: [
          { label: 'All Products', to: '/products' },
          { label: 'Add Product', to: '/products/new' },
          { label: 'Size & Color Attributes', to: '/products/attributes' },
        ],
      },
      { id: 'categories', label: 'Categories', iconName: 'categories', to: '/categories' },
      { id: 'brands', label: 'Brands', iconName: 'brands', to: '/brands' },
      { id: 'inventory', label: 'Inventory', iconName: 'inventory', to: '/inventory' },
    ],
  },
  {
    title: 'Marketing and storefront',
    items: [
      { id: 'customers', label: 'Customers', iconName: 'customers', to: '/customers' },
      {
        id: 'marketing',
        label: 'Marketing',
        iconName: 'marketing',
        children: [
          { label: 'Campaigns', to: '/marketing/campaigns' },
          { label: 'Email & Push', to: '/marketing/notifications' },
        ],
      },
      { id: 'discounts', label: 'Discounts & Coupons', iconName: 'discounts', to: '/discounts' },
      { id: 'banners', label: 'Banners & Sliders', iconName: 'banners', to: '/banners' },
      { id: 'homepage', label: 'Homepage Manager', iconName: 'homepage', to: '/homepage' },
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
        children: [
          { label: 'Sales Reports', to: '/reports/sales' },
          { label: 'Customer Insights', to: '/reports/customers' },
        ],
      },
      { id: 'users', label: 'Users & Roles', iconName: 'users', to: '/users' },
      {
        id: 'settings',
        label: 'Settings',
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
  const location = useLocation();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    products: false,
    marketing: false,
    reports: false,
    settings: false,
  });

  const toggleGroup = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isGroupActive = (item: NavItem) =>
    item.children?.some((child) => location.pathname === child.to) ?? false;

  const rowClass = (active: boolean) =>
    `relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#057A70] focus-visible:outline-none ${
      active
        ? 'bg-[#EBF7F4] font-extrabold text-[#057A70]'
        : 'font-semibold text-[#545454] hover:bg-[#F5F5F5] hover:text-[#242424]'
    }`;

  const activeBar = (
    <span className="absolute top-1.5 bottom-1.5 -left-3 w-1 rounded-r-full bg-[#057A70]" />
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
            setExpanded((prev) => ({ ...prev, [item.id]: true }));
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
      const isOpen = expanded[item.id] || groupActive;

      return (
        <div key={item.id}>
          <button
            type="button"
            onClick={() => toggleGroup(item.id)}
            aria-expanded={isOpen}
            className={`cursor-pointer ${rowClass(false)} ${groupActive ? '!font-extrabold !text-[#057A70]' : ''}`}
          >
            <HopkidIcon name={item.iconName} active={groupActive} className="h-[18px] w-[18px] shrink-0" />
            <span className="flex-1 text-left">{item.label}</span>
            <HopkidIcon
              name={isOpen ? 'chevronDown' : 'chevronRight'}
              className="h-4 w-4 opacity-60"
            />
          </button>

          {isOpen && (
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
          )}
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
            {item.badge && collapsed && (
              <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-[#A7144C]" />
            )}
            {item.badge && !collapsed && (
              <span className="rounded-full bg-[#A7144C] px-2 py-0.5 text-[11px] leading-none font-bold text-white">
                {item.badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  const renderSidebar = (collapsed: boolean) => (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-[#EBEBEB] bg-white select-none ${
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
          className="absolute top-3 right-2 rounded-lg p-1.5 text-[#545454] hover:bg-[#F5F5F5] lg:hidden"
          aria-label="Close sidebar"
        >
          <HopkidIcon name="close" className="h-5 w-5" />
        </button>
      </div>

      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 pb-6">
        {NAV_GROUPS.map((group) => (
          <div
            key={group.title ?? 'main'}
            className={`space-y-0.5 first:mt-1 ${
              collapsed ? 'mt-2 border-t border-[#EBEBEB] pt-2 first:border-t-0 first:pt-0' : 'mt-5'
            }`}
          >
            {group.title && !collapsed && (
              <p className="px-3 pb-1.5 text-xs font-bold text-[#8A8A8A]">{group.title}</p>
            )}
            {group.items.map((item) => renderItem(item, collapsed))}
          </div>
        ))}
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
            className="absolute top-[54px] -right-3.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#D9D9D9] bg-white text-[#057A70] shadow-sm hover:bg-[#EBF7F4] focus-visible:ring-2 focus-visible:ring-[#057A70] focus-visible:outline-none"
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
            className="fixed inset-0 bg-[#242424]/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">{renderSidebar(false)}</div>
        </div>
      )}
    </>
  );
};
