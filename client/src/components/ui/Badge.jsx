const variants = {
  available: 'bg-green-100 text-green-700',
  in_use: 'bg-blue-100 text-blue-700',
  maintenance: 'bg-amber-100 text-amber-700',
  retired: 'bg-slate-100 text-slate-600',
  completed: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  in_progress: 'bg-blue-100 text-blue-700',
  active: 'bg-green-100 text-green-700',
  returned: 'bg-slate-100 text-slate-600',
  excellent: 'bg-emerald-100 text-emerald-700',
  good: 'bg-green-100 text-green-700',
  fair: 'bg-amber-100 text-amber-700',
  poor: 'bg-red-100 text-red-700',
  preventive: 'bg-purple-100 text-purple-700',
  corrective: 'bg-red-100 text-red-700',
  default: 'bg-slate-100 text-slate-600',
};

export default function Badge({ value, label }) {
  const key = value?.toLowerCase().replace(/ /g, '_');
  const cls = variants[key] || variants.default;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label || value?.replace(/_/g, ' ')}
    </span>
  );
}
