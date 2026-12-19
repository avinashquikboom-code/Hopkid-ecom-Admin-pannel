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
    <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[#EBEBEB] bg-white px-4 sm:px-6">
      {/* Left: Hamburger + Search */}
      <div className="flex flex-1 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] text-[#242424] transition-colors hover:bg-[#EBF7F4] hover:text-[#3BA38B]"
          aria-label="Toggle navigation menu"
        >
          <HopkidIcon name="menu" className="h-5 w-5" />
        </button>

        <div className="relative w-full max-w-[420px]">
          <HopkidIcon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#545454]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search for orders, products, customers..."
            className="h-10 w-full rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] pr-4 pl-10 text-[13.5px] text-[#242424] placeholder-[#545454] transition-all focus:border-[#3AA08B] focus:bg-white focus:ring-2 focus:ring-[#3BA38B]/15 focus:outline-none"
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
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#EBEBEB] bg-white text-[#242424] transition-colors hover:bg-[#EBF7F4] hover:text-[#3BA38B]"
            aria-label="Notifications"
          >
            <HopkidIcon name="bell" className="h-[18px] w-[18px]" />
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#A7144C] ring-2 ring-white" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#EBEBEB] bg-white p-3.5 shadow-xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-[#242424]">Notifications</span>
                <span className="rounded-full bg-[#EBF7F4] px-2 py-0.5 text-[10px] font-semibold text-[#3BA38B]">
                  3 New
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-[#F7F7F7] p-2.5">
                  <p className="font-semibold text-[#242424]">New Order #HPK2418</p>
                  <p className="text-[#545454]">Priya Sharma placed an order for ₹2,499</p>
                </div>
                <div className="rounded-xl bg-[#F1F3CD]/70 p-2.5">
                  <p className="font-semibold text-[#242424]">Low Stock Alert</p>
                  <p className="text-[#545454]">Girls Frill Dress has 18 units left</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/settings/general')}
          className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-[#EBEBEB] bg-white text-[#242424] transition-colors hover:bg-[#EBF7F4] hover:text-[#3BA38B]"
          aria-label="Help center"
          title="Help & Store Settings"
        >
          <HopkidIcon name="help" className="h-[18px] w-[18px]" />
        </button>

        <div className="hidden h-6 w-px bg-[#EBEBEB] sm:block" />

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 rounded-xl py-1 pr-1.5 pl-1 transition-colors hover:bg-[#F7F7F7]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#3BA38B] to-[#A7144C] text-xs font-bold text-white shadow-sm ring-2 ring-[#D7EFE9]">
              AV
            </div>
            <div className="hidden text-left md:block">
              <p className="text-[13px] font-semibold text-[#242424] leading-tight">
                {admin?.name ?? 'Ananya Verma'}
              </p>
              <p className="text-[11px] font-medium text-[#545454] leading-tight">
                {admin?.role ?? 'Super Admin'}
              </p>
            </div>
            <HopkidIcon
              name="chevronDown"
              className="hidden h-4 w-4 text-[#545454] md:block"
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#EBEBEB] bg-white p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/users');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#242424] hover:bg-[#EBF7F4] hover:text-[#3BA38B]"
              >
                <HopkidIcon name="user" className="h-4 w-4" />
                Admin Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/settings/general');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#242424] hover:bg-[#EBF7F4] hover:text-[#3BA38B]"
              >
                <HopkidIcon name="settings" className="h-4 w-4" />
                Store Settings
              </button>
              <div className="my-1 h-px bg-[#EBEBEB]" />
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
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
