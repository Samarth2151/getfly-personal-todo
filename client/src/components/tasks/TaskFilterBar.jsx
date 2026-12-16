import { useState } from 'react';
import { ListFilter, RotateCcw, Search, X } from 'lucide-react';

export default function TaskFilterBar({ filters, onChange, onReset, searchRef }) {
  const [searchFocused, setSearchFocused] = useState(false);
  const hasActiveFilters = Boolean(filters.search.trim()) || filters.priority !== 'all' || filters.status !== 'all' || filters.sort !== 'newest';

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className={`relative min-w-[220px] flex-1 rounded-xl border bg-slate-50 transition dark:bg-slate-950/60 ${searchFocused ? 'border-blue-400 ring-4 ring-blue-100/70 dark:ring-blue-950/50' : 'border-slate-200 dark:border-slate-700'}`}>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchRef}
            type="search"
            value={filters.search}
            onChange={(event) => onChange('search', event.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search your tasks"
            aria-label="Search tasks"
            className="h-10 w-full rounded-xl bg-transparent pl-9 pr-16 text-sm outline-none placeholder:text-slate-400"
          />
          {filters.search ? (
            <button type="button" onClick={() => onChange('search', '')} aria-label="Clear search" className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"><X size={15} /></button>
          ) : (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-900">/</span>
          )}
        </div>

        <label className="relative">
          <span className="sr-only">Priority</span>
          <select value={filters.priority} onChange={(event) => onChange('priority', event.target.value)} className="h-10 min-w-[126px] appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-600 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-100/70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:focus:ring-blue-950/50">
            <option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option>
          </select>
          <ListFilter size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </label>

        <label className="relative">
          <span className="sr-only">Status</span>
          <select value={filters.status} onChange={(event) => onChange('status', event.target.value)} className="h-10 min-w-[122px] appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium capitalize text-slate-600 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-100/70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:focus:ring-blue-950/50">
            <option value="all">All statuses</option><option value="pending">Pending</option><option value="completed">Completed</option><option value="overdue">Overdue</option><option value="upcoming">Upcoming</option>
          </select>
          <ListFilter size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </label>

        <label className="relative">
          <span className="sr-only">Sort tasks</span>
          <select value={filters.sort} onChange={(event) => onChange('sort', event.target.value)} className="h-10 min-w-[128px] appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-600 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-100/70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:focus:ring-blue-950/50">
            <option value="newest">Newest first</option><option value="dueDate">Due date</option><option value="priority">Priority</option>
          </select>
          <ListFilter size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </label>

        {hasActiveFilters && (
          <button type="button" onClick={onReset} className="inline-flex h-10 items-center gap-2 rounded-xl px-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100">
            <RotateCcw size={14} /> Reset filters
          </button>
        )}
      </div>
    </section>
  );
}
