import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard, Package, Building2, Wrench,
  ArrowLeftRight, BarChart3, LogOut, Activity,
  ChevronLeft, ChevronRight, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/assets', icon: Package, label: 'Assets' },
  { to: '/departments', icon: Building2, label: 'Departments' },
  { to: '/maintenance', icon: Wrench, label: 'Maintenance' },
  { to: '/allocations', icon: ArrowLeftRight, label: 'Allocations' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
];

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile, onToggleCollapse }) {
  const { user, logout } = useAuth();

  // When iconised, hide the text labels on md+ but always show them inside the
  // mobile drawer (where the sidebar is full-width regardless of `collapsed`).
  const labelHidden = collapsed ? 'md:hidden' : '';
  const centerWhenCollapsed = collapsed ? 'md:justify-center md:px-0' : '';

  return (
    <>
      {/* Dimmed backdrop behind the mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 h-full z-50 bg-slate-900 flex flex-col
          transition-transform duration-300 ease-in-out
          w-64 ${collapsed ? 'md:w-20' : 'md:w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
        `}
      >
        {/* Header / logo — clicking navigates to the Dashboard */}
        <div className="h-16 px-4 border-b border-slate-700 flex items-center justify-between shrink-0">
          <Link
            to="/"
            onClick={onCloseMobile}
            title="Go to Dashboard"
            className={`flex items-center gap-3 min-w-0 ${collapsed ? 'md:justify-center md:w-full' : ''}`}
          >
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className={`min-w-0 ${labelHidden}`}>
              <p className="text-white font-bold text-sm leading-tight">MedTrack</p>
              <p className="text-slate-400 text-xs truncate">Asset Management</p>
            </div>
          </Link>
          {/* Close button — mobile drawer only */}
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 -mr-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'active' : ''} ${centerWhenCollapsed}`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className={labelHidden}>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Collapse / expand toggle — tablet & desktop only */}
        <button
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`hidden md:flex items-center gap-2 mx-3 mb-2 px-4 py-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white text-sm font-medium transition-colors ${centerWhenCollapsed}`}
        >
          {collapsed ? <ChevronRight className="w-5 h-5 shrink-0" /> : <ChevronLeft className="w-5 h-5 shrink-0" />}
          <span className={labelHidden}>Collapse</span>
        </button>

        {/* User + logout */}
        <div className="p-3 border-t border-slate-700 shrink-0">
          <div className={`flex items-center gap-3 px-1 mb-3 ${collapsed ? 'md:justify-center' : ''}`}>
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className={`flex-1 min-w-0 ${labelHidden}`}>
              <p className="text-white text-xs font-medium truncate">{user?.name}</p>
              <p className="text-slate-400 text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title={collapsed ? 'Logout' : undefined}
            className={`sidebar-item w-full ${centerWhenCollapsed}`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={labelHidden}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
