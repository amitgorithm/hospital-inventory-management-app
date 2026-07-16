import { Link } from 'react-router-dom';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', trend, to }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    teal: 'bg-teal-50 text-teal-600',
    slate: 'bg-slate-100 text-slate-600',
  };

  const base = 'bg-white rounded-xl shadow-sm border border-slate-100 p-3 sm:p-5 flex items-center justify-between gap-2';

  const content = (
    <>
      <div className="min-w-0">
        <p className="text-xs sm:text-sm text-slate-500 font-medium truncate">{title}</p>
        <p className="text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 sm:mt-1 truncate">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1 truncate">{subtitle}</p>}
        {trend && (
          <p className={`text-xs mt-1 font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last month
          </p>
        )}
      </div>
      {Icon && (
        <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${colors[color] || colors.blue}`}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
      )}
    </>
  );

  // When `to` is provided the whole card becomes a link to the relevant section.
  if (to) {
    return (
      <Link
        to={to}
        className={`${base} hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer`}
      >
        {content}
      </Link>
    );
  }

  return <div className={base}>{content}</div>;
}
