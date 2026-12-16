import { useState } from 'react';
import { AlertTriangle, CalendarClock, Check, CheckCircle2, ChevronDown, ChevronUp, Clock3, Pencil, Trash2 } from 'lucide-react';
import { getDueDateBadgeClass, getDueDateStatus, getPriorityBadgeClass } from '../../utils/taskHelpers.js';

export default function TaskItem({ task, onToggle, onEdit, onDelete, toggling = false }) {
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const dueStatus = getDueDateStatus(task);
  const dueIcons = {
    completed: CheckCircle2,
    overdue: AlertTriangle,
    today: Clock3,
    upcoming: CalendarClock,
    scheduled: CalendarClock,
  };
  const DueIcon = dueIcons[dueStatus.state] || CalendarClock;

  async function handleDelete() {
    const confirmed = window.confirm(`Delete “${task.title}”? This cannot be undone.`);
    if (!confirmed) return;
    setDeleting(true);
    try {
      await onDelete(task._id);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <article className={`group rounded-2xl border bg-white p-4 shadow-sm transition duration-200 hover:shadow-md dark:bg-slate-900/70 sm:p-5 ${task.isCompleted ? 'border-slate-200/70 dark:border-slate-800' : 'border-slate-200/90 dark:border-slate-800'}`}>
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.isCompleted === true}
          aria-label={`${task.isCompleted ? 'Reopen' : 'Complete'} task: ${task.title}`}
          disabled={toggling}
          onClick={() => onToggle(task)}
          className={`mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 dark:focus-visible:ring-blue-950/70 ${task.isCompleted ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-transparent hover:border-blue-500 dark:border-slate-600 dark:hover:border-blue-400'} ${toggling ? 'cursor-wait opacity-60' : ''}`}
        >
          {toggling ? <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-current" /> : task.isCompleted ? <Check size={13} strokeWidth={3} /> : null}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="min-w-0 flex-1">
              <h3 className={`break-words text-sm font-semibold leading-5 transition ${task.isCompleted ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>{task.title}</h3>
              {task.description && (
                <div className="mt-1.5">
                  <p className={`whitespace-pre-wrap break-words text-xs leading-5 text-slate-500 dark:text-slate-400 ${descriptionExpanded ? '' : 'line-clamp-2'}`}>{task.description}</p>
                  <button type="button" onClick={() => setDescriptionExpanded((expanded) => !expanded)} className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 transition hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
                    {descriptionExpanded ? <>Show less <ChevronUp size={13} /></> : <>Show more <ChevronDown size={13} /></>}
                  </button>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-70 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <button type="button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit task" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950/50 dark:hover:text-blue-300"><Pencil size={15} /></button>
              <button type="button" onClick={handleDelete} disabled={deleting} aria-label={`Delete ${task.title}`} title="Delete task" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-300">
                {deleting ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-transparent" /> : <Trash2 size={15} />}
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${getPriorityBadgeClass(task.priority)}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${task.priority === 'high' ? 'bg-rose-500' : task.priority === 'low' ? 'bg-slate-400' : 'bg-amber-500'}`} />
              {task.priority || 'medium'}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getDueDateBadgeClass(dueStatus.state)}`}>
              <DueIcon size={12} />{dueStatus.label}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
