import { Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ title }) {
  const { user } = useAuth();
  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 fixed top-0 right-0 left-64 z-30">
      <h1 className="text-lg font-semibold text-slate-800">{title}</h1>
      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="text-sm text-slate-500">
          Welcome, <span className="font-medium text-slate-700">{user?.name}</span>
        </div>
      </div>
    </header>
  );
}
