const COLOR_MAP = {
  // Task statuses
  Todo: 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Review: 'bg-amber-100 text-amber-800',
  Completed: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-rose-100 text-rose-700',
  // Priorities
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-sky-100 text-sky-700',
  High: 'bg-orange-100 text-orange-700',
  Critical: 'bg-red-100 text-red-700',
  // Project statuses & roles
  Active: 'bg-emerald-100 text-emerald-700',
  'On Hold': 'bg-amber-100 text-amber-800',
  Archived: 'bg-slate-200 text-slate-600',
  Admin: 'bg-purple-100 text-purple-700',
  Manager: 'bg-indigo-100 text-indigo-700',
  Member: 'bg-slate-100 text-slate-700',
};

export default function Badge({ label, className = '' }) {
  const colors = COLOR_MAP[label] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors} ${className}`}>
      {label}
    </span>
  );
}