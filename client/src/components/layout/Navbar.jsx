import { Menu, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar({ title, collapsed, onOpenMobile }) {
  const { user } = useAuth();
  return (
    <header
      className={`h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-6 fixed top-0 right-0 left-0 z-30 transition-all duration-300 ${collapsed ? 'md:left-20' : 'md:left-64'}`}
    >
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Hamburger — opens the drawer on phones */}
        <button
          onClick={onOpenMobile}
          className="md:hidden p-2 -ml-2 text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-50"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* MedTrack brand + current section — phones only
            (tablet/desktop show the brand in the sidebar) */}
        <Link to="/" className="md:hidden flex items-center gap-2 min-w-0" title="Go to Dashboard">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <span className="min-w-0 leading-tight">
            <span className="block font-bold text-slate-800 text-sm">MedTrack</span>
            <span className="block text-[11px] font-medium text-blue-600 truncate">{title}</span>
          </span>
        </Link>

        {/* Page title — tablet & desktop */}
        <h1 className="hidden md:block text-lg font-semibold text-slate-800 truncate">{title}</h1>
      </div>
      <div className="flex items-center gap-1 sm:gap-4 shrink-0">
        <NotificationBell />
        <div className="hidden sm:block text-sm text-slate-500">
          Welcome, <span className="font-medium text-slate-700">{user?.name}</span>
        </div>
      </div>
    </header>
  );
}
