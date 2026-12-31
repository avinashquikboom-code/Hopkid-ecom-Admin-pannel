import React, { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HopKidAiWidget } from '@/features/hopkid-ai/HopKidAiWidget';
import type { LayoutOutletContext } from '@/shared/layoutContext';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';

export const AdminLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [desktopOpen, setDesktopOpen] = useState(
    () => localStorage.getItem('hopkid_sidebar') !== 'closed',
  );

  // Desktop collapses the fixed sidebar; smaller screens open it as a drawer.
  const toggleSidebar = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      localStorage.setItem('hopkid_sidebar', desktopOpen ? 'closed' : 'open');
      setDesktopOpen(!desktopOpen);
    } else {
      setMobileOpen(true);
    }
  };

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-surface text-ink">
      <Sidebar
        desktopOpen={desktopOpen}
        onToggleDesktop={toggleSidebar}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          onToggleSidebar={toggleSidebar}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1440px]">
            <Suspense
              fallback={
                <div className="h-64 animate-pulse rounded-2xl border border-line bg-white" />
              }
            >
              <Outlet context={{ searchQuery } satisfies LayoutOutletContext} />
            </Suspense>
          </div>
        </main>
      </div>
      <HopKidAiWidget />
    </div>
  );
};
