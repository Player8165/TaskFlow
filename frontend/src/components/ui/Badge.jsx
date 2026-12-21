const COLOR_MAP = {
  // Task statuses
  Todo: 'bg-arctic/70 text-peacock ring-1 ring-inset ring-sapphire/40',
  'In Progress': 'bg-sapphire/30 text-peacock ring-1 ring-inset ring-sapphire/60',
  Review: 'bg-lace text-peacock ring-1 ring-inset ring-sage/70',
  Completed: 'bg-spruce text-lace ring-1 ring-inset ring-peacock/40',
  Cancelled: 'bg-bubblegum/80 text-peacock ring-1 ring-inset ring-ballet/70',
  // Priorities
  Low: 'bg-arctic/60 text-spruce ring-1 ring-inset ring-arctic',
  Medium: 'bg-lace text-peacock ring-1 ring-inset ring-pistachio/50',
  High: 'bg-bubblegum text-peacock ring-1 ring-inset ring-ballet/70',
  Critical: 'bg-ballet text-peacock ring-1 ring-inset ring-peacock/20 font-semibold',
  // Project statuses & roles
  Active: 'bg-sapphire/35 text-peacock ring-1 ring-inset ring-spruce/30',
  'On Hold': 'bg-sage/40 text-peacock ring-1 ring-inset ring-pistachio/50',
  Archived: 'bg-slate-200/80 text-spruce ring-1 ring-inset ring-slate-300',
  Admin: 'bg-peacock text-lace ring-1 ring-inset ring-peacock',
  Manager: 'bg-pistachio/35 text-peacock ring-1 ring-inset ring-pistachio/60',
  Member: 'bg-arctic/80 text-peacock ring-1 ring-inset ring-sapphire/50',
};

export default function Badge({ label, className = '' }) {
  const colors = COLOR_MAP[label] || 'bg-arctic/60 text-peacock ring-1 ring-inset ring-sapphire/30';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors} ${className}`}
    >
      {label}
    </span>
  );
}
