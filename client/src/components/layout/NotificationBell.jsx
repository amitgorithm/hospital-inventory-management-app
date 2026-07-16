import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, AlertTriangle, Wrench, CheckCircle,
  ArrowLeftRight, Package, CheckCheck,
} from 'lucide-react';

// Dummy but app-relevant notifications. Each links to the section it concerns.
const NOTIFICATIONS = [
  {
    id: 1,
    icon: AlertTriangle,
    color: 'bg-red-50 text-red-600',
    title: 'Warranty expired',
    desc: 'Infusion Pump (AST-004) warranty has expired.',
    time: '2h ago',
    to: '/reports',
  },
  {
    id: 2,
    icon: Wrench,
    color: 'bg-amber-50 text-amber-600',
    title: 'Maintenance in progress',
    desc: 'X-Ray Machine detector panel replacement underway.',
    time: '5h ago',
    to: '/maintenance',
  },
  {
    id: 3,
    icon: CheckCircle,
    color: 'bg-green-50 text-green-600',
    title: 'Maintenance completed',
    desc: 'Ventilator annual calibration marked complete.',
    time: '1d ago',
    to: '/maintenance',
  },
  {
    id: 4,
    icon: ArrowLeftRight,
    color: 'bg-blue-50 text-blue-600',
    title: 'New allocation',
    desc: 'Patient Monitor allocated to a department.',
    time: '1d ago',
    to: '/allocations',
  },
  {
    id: 5,
    icon: Package,
    color: 'bg-teal-50 text-teal-600',
    title: 'Low availability',
    desc: 'Only 4 assets are currently available.',
    time: '2d ago',
    to: '/assets',
  },
  {
    id: 6,
    icon: AlertTriangle,
    color: 'bg-amber-50 text-amber-600',
    title: 'Warranty alerts',
    desc: '15 assets need warranty attention.',
    time: '3d ago',
    to: '/reports',
  },
];

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState(() => new Set());
  const ref = useRef(null);
  const navigate = useNavigate();

  // Close on outside click or Escape.
  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const unreadCount = NOTIFICATIONS.filter((n) => !readIds.has(n.id)).length;

  const openNotification = (n) => {
    setReadIds((prev) => new Set(prev).add(n.id));
    setOpen(false);
    navigate(n.to);
  };

  const markAllRead = () => setReadIds(new Set(NOTIFICATIONS.map((n) => n.id)));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 relative"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-800">Notifications</h3>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold text-white bg-red-500 rounded-full px-1.5 py-0.5">{unreadCount} new</span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-50">
            {NOTIFICATIONS.map((n) => {
              const Icon = n.icon;
              const unread = !readIds.has(n.id);
              return (
                <button
                  key={n.id}
                  onClick={() => openNotification(n)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors ${unread ? 'bg-blue-50/40' : ''}`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${n.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-800 truncate">{n.title}</p>
                      {unread && <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.desc}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{n.time}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <button
            onClick={() => { setOpen(false); navigate('/reports'); }}
            className="w-full text-center text-xs font-medium text-blue-600 hover:bg-slate-50 py-2.5 border-t border-slate-100"
          >
            View all activity
          </button>
        </div>
      )}
    </div>
  );
}
