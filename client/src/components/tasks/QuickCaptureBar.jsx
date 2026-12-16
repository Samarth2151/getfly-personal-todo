import { useState } from 'react';
import { CalendarClock, LoaderCircle, Plus, Zap } from 'lucide-react';
import { fromDateTimeLocal, getDefaultDueDateTimeLocal, getPriorityBadgeClass, parseQuickCapture } from '../../utils/taskHelpers.js';

export default function QuickCaptureBar({ onCreate }) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const parsed = parseQuickCapture(title);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!parsed.title) {
      setError('Add a task title to get started.');
      return;
    }
    if (parsed.title.length > 140) {
      setError('Task titles can be up to 140 characters.');
      return;
    }

    const localDueDate = dueDate || getDefaultDueDateTimeLocal();
    const dueDateIso = fromDateTimeLocal(localDueDate);
    if (!dueDateIso) {
      setError('Choose a valid due date and time.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onCreate({ title: parsed.title, priority: parsed.priority, dueDate: dueDateIso });
      setTitle('');
      setDueDate('');
    } catch {
      // Keep the capture text so it can be corrected or retried.
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20"><Plus size={20} /></span>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Quick capture task title</span>
          <input
            value={title}
            onChange={(event) => { setTitle(event.target.value); setError(''); }}
            placeholder="Add a task… try !high"
            maxLength={190}
            className="h-10 w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-slate-100"
          />
        </label>
        <span className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold capitalize sm:inline-flex ${getPriorityBadgeClass(parsed.priority)}`}>
          <Zap size={12} />{parsed.hasPriorityToken ? parsed.priority : 'medium'}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <label className="inline-flex h-8 items-center gap-2 rounded-lg px-2 text-xs text-slate-500 transition hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800">
            <CalendarClock size={14} />
            <span className="sr-only">Optional due date and time</span>
            <input
              type="datetime-local"
              value={dueDate}
              onChange={(event) => { setDueDate(event.target.value); setError(''); }}
              aria-label="Optional due date and time"
              className="w-[152px] bg-transparent text-xs text-slate-500 outline-none dark:text-slate-300"
            />
          </label>
          <span className="text-[11px] text-slate-400">Tokens: <strong className="font-semibold text-slate-500 dark:text-slate-300">!low</strong> · <strong className="font-semibold text-slate-500 dark:text-slate-300">!med</strong> · <strong className="font-semibold text-slate-500 dark:text-slate-300">!high</strong></span>
        </div>
        <button type="submit" disabled={saving} className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70">
          {saving ? <LoaderCircle size={15} className="animate-spin" /> : <Plus size={15} />}
          {saving ? 'Adding…' : 'Add task'}
          <span className="hidden rounded border border-white/25 px-1 py-0.5 text-[9px] font-medium text-blue-100 md:inline">↵</span>
        </button>
      </div>
      {error && <p role="alert" className="mt-2 pl-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </form>
  );
}
