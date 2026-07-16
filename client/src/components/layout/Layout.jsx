import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

const titles = {
  '/': 'Dashboard',
  '/assets': 'Asset Management',
  '/departments': 'Departments',
  '/maintenance': 'Maintenance Records',
  '/allocations': 'Asset Allocations',
  '/reports': 'Analytics & Reports',
};

export default function Layout({ children }) {
  const { pathname } = useLocation();
  // `collapsed` = iconised (icons-only) sidebar on tablet/desktop.
  // `mobileOpen` = off-canvas drawer visibility on phones.
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Intuitive defaults based on available space: expanded on wide desktops,
  // iconised on tablets/smaller laptops. Only auto-switch when crossing the
  // threshold so a manual toggle isn't clobbered on every resize event.
  useEffect(() => {
    let prev = window.innerWidth;
    setCollapsed(window.innerWidth < 1280);
    const onResize = () => {
      const w = window.innerWidth;
      if (prev >= 1280 && w < 1280) setCollapsed(true);
      if (prev < 1280 && w >= 1280) setCollapsed(false);
      prev = w;
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />
      <div className={`transition-all duration-300 ${collapsed ? 'md:ml-20' : 'md:ml-64'}`}>
        <Navbar
          title={titles[pathname] || 'MedTrack'}
          collapsed={collapsed}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main className="pt-16 min-h-screen">
          <div className="p-4 sm:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
