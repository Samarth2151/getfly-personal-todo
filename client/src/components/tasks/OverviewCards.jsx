import { AlertTriangle, CalendarClock, CheckCheck, CircleDashed } from 'lucide-react';

const cards = [
  { status: 'pending', label: 'Pending', key: 'pending', icon: CircleDashed, accent: 'blue' },
  { status: 'completed', label: 'Completed', key: 'completed', icon: CheckCheck, accent: 'emerald' },
  { status: 'overdue', label: 'Overdue', key: 'overdue', icon: AlertTriangle, accent: 'rose' },
  { status: 'upcoming', label: 'Upcoming', key: 'upcoming', icon: CalendarClock, accent: 'violet' },
];

const accents = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300',
};

export default function OverviewCards({ stats, status, onStatusChange }) {
  return (
    <section aria-label="Task overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ status: cardStatus, label, key, icon: Icon, accent }) => {
        const active = status === cardStatus;
        return (
          <button
            key={cardStatus}
            type="button"
            aria-pressed={active}
            onClick={() => onStatusChange(active ? 'all' : cardStatus)}
            className={`group rounded-2xl border bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 dark:bg-slate-900/70 dark:focus-visible:ring-blue-950/60 sm:p-5 ${active ? 'border-blue-300 ring-2 ring-blue-100 dark:border-blue-700 dark:ring-blue-950/70' : 'border-slate-200/80 dark:border-slate-800'}`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span>
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${accents[accent]}`}><Icon size={17} /></span>
            </span>
            <span className="mt-3 flex items-end justify-between">
              <span className="text-[28px] font-semibold leading-none tracking-tight text-slate-800 dark:text-slate-100">{stats?.[key] ?? 0}</span>
              <span className={`text-[11px] font-medium transition ${active ? 'text-blue-700 dark:text-blue-300' : 'text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-300'}`}>
                {active ? 'Showing' : 'View tasks'}
              </span>
            </span>
          </button>
        );
      })}
    </section>
  );
}
