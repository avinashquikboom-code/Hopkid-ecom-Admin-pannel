import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AuthContext';
import { HopkidIcon } from '../common/HopkidIcon';

interface TopHeaderProps {
  onToggleSidebar: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onToggleSidebar,
  searchQuery,
  onSearchChange,
}) => {
  const navigate = useNavigate();
  const { admin, logout } = useAdminAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-line bg-white px-4 sm:px-6">
      {/* Left: Hamburger + Search */}
      <div className="flex flex-1 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-mint hover:text-brand"
          aria-label="Toggle navigation menu"
        >
          <HopkidIcon name="menu" className="h-5 w-5" />
        </button>

        <div className="relative w-full max-w-[420px]">
          <HopkidIcon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search for orders, products, customers..."
            className="h-10 w-full rounded-xl border border-line bg-surface pr-4 pl-10 text-[13px] text-ink placeholder-ink-muted transition-all focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15 focus:outline-none"
          />
        </div>
      </div>

      {/* Right: Notification, Help, Admin Profile */}
      <div className="flex items-center gap-2 sm:gap-3.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:bg-mint hover:text-brand"
            aria-label="Notifications"
          >
            <HopkidIcon name="bell" className="h-[18px] w-[18px]" />
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-berry ring-2 ring-white" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-white p-3.5 shadow-xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-ink">Notifications</span>
                <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold text-brand">
                  3 New
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-surface p-2.5">
                  <p className="font-semibold text-ink">New Order #HPK2418</p>
                  <p className="text-ink-muted">Priya Sharma placed an order for ₹2,499</p>
                </div>
                <div className="rounded-xl bg-[#F1F3CD]/70 p-2.5">
                  <p className="font-semibold text-ink">Low Stock Alert</p>
                  <p className="text-ink-muted">Girls Frill Dress has 18 units left</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/settings/general')}
          className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:bg-mint hover:text-brand"
          aria-label="Help center"
          title="Help & Store Settings"
        >
          <HopkidIcon name="help" className="h-[18px] w-[18px]" />
        </button>

        <div className="hidden h-6 w-px bg-line sm:block" />

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 rounded-xl py-1 pr-1.5 pl-1 transition-colors hover:bg-surface"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-berry text-xs font-bold text-white shadow-sm ring-2 ring-mint-strong">
              {(admin?.name || 'Admin')
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-[13px] font-semibold text-ink leading-tight">
                {admin?.name ?? 'Hopkid Admin'}
              </p>
              <p className="text-[11px] font-medium text-ink-muted leading-tight">
                {admin?.role ?? 'Super Admin'}
              </p>
            </div>
            <HopkidIcon
              name="chevronDown"
              className="hidden h-4 w-4 text-ink-muted md:block"
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-line bg-white p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/profile');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-mint hover:text-brand"
              >
                <HopkidIcon name="user" className="h-4 w-4" />
                My Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/settings/general');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-mint hover:text-brand"
              >
                <HopkidIcon name="settings" className="h-4 w-4" />
                Account Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/profile?tab=security');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-mint hover:text-brand"
              >
                <HopkidIcon name="lock" className="h-4 w-4" />
                Change Password
              </button>
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <HopkidIcon name="logout" className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
