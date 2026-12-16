import { useEffect, useState } from 'react';
import { CalendarClock, Check, LoaderCircle, X } from 'lucide-react';
import { fromDateTimeLocal, getDefaultDueDateTimeLocal, toDateTimeLocal } from '../../utils/taskHelpers.js';

export default function TaskModal({ task = null, onClose, onSave }) {
  const editing = Boolean(task);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', isCompleted: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || 'medium',
      dueDate: task?.dueDate ? toDateTimeLocal(task.dueDate) : getDefaultDueDateTimeLocal(),
      isCompleted: task?.isCompleted === true,
    });
    setErrors({});
  }, [task]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: '', form: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const title = form.title.trim();
    if (!title) nextErrors.title = 'A task title is required.';
    else if (title.length > 140) nextErrors.title = 'Task titles can be up to 140 characters.';
    if (form.description.length > 1500) nextErrors.description = 'Descriptions can be up to 1500 characters.';
    const dueDate = fromDateTimeLocal(form.dueDate);
    if (!dueDate) nextErrors.dueDate = 'Choose a valid due date and time.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setErrors({});
    try {
      const payload = {
        title,
        description: form.description.trim(),
        priority: form.priority,
        dueDate,
        ...(editing ? { isCompleted: form.isCompleted } : {}),
      };
      await onSave(payload);
      onClose();
    } catch (error) {
      setErrors({ form: error.response?.data?.message || 'Could not save this task. Please try again.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="task-modal-title" className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:max-w-xl sm:rounded-3xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 dark:border-slate-800 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-blue-600 dark:text-blue-400">{editing ? 'Task details' : 'New task'}</p>
            <h2 id="task-modal-title" className="mt-1.5 text-xl font-semibold tracking-tight">{editing ? 'Edit task' : 'Create a task'}</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Give your next step a name and a time.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
          {errors.form && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">{errors.form}</p>}

          <div>
            <label htmlFor="task-title" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Title <span className="text-rose-500">*</span></label>
            <input id="task-title" name="title" autoFocus value={form.title} onChange={updateField} maxLength={140} placeholder="What needs to get done?" aria-invalid={Boolean(errors.title)} className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm outline-none transition placeholder:text-slate-400 dark:bg-slate-950/70 ${errors.title ? 'border-rose-400 ring-4 ring-rose-100 dark:ring-rose-950/40' : 'border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100/70 dark:border-slate-700 dark:focus:ring-blue-950/50'}`} />
            <div className="mt-1.5 flex justify-between gap-3">
              {errors.title ? <p className="text-xs text-rose-600 dark:text-rose-400">{errors.title}</p> : <span />}
              <span className="text-[10px] text-slate-400">{form.title.length}/140</span>
            </div>
          </div>

          <div>
            <label htmlFor="task-description" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Description <span className="font-normal text-slate-400">· optional</span></label>
            <textarea id="task-description" name="description" value={form.description} onChange={updateField} maxLength={1500} rows={4} placeholder="Add a little context…" aria-invalid={Boolean(errors.description)} className={`w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 dark:bg-slate-950/70 ${errors.description ? 'border-rose-400 ring-4 ring-rose-100 dark:ring-rose-950/40' : 'border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100/70 dark:border-slate-700 dark:focus:ring-blue-950/50'}`} />
            <div className="mt-1.5 flex justify-between gap-3">
              {errors.description ? <p className="text-xs text-rose-600 dark:text-rose-400">{errors.description}</p> : <span />}
              <span className="text-[10px] text-slate-400">{form.description.length}/1500</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-priority" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Priority</label>
              <select id="task-priority" name="priority" value={form.priority} onChange={updateField} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm capitalize outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100/70 dark:border-slate-700 dark:bg-slate-950/70 dark:focus:ring-blue-950/50">
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </div>
            <div>
              <label htmlFor="task-due-date" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Due date & time <span className="text-rose-500">*</span></label>
              <div className={`flex h-11 items-center gap-2 rounded-xl border bg-white px-3 dark:bg-slate-950/70 ${errors.dueDate ? 'border-rose-400 ring-4 ring-rose-100 dark:ring-rose-950/40' : 'border-slate-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100/70 dark:border-slate-700 dark:focus-within:ring-blue-950/50'}`}>
                <CalendarClock size={16} className="shrink-0 text-slate-400" />
                <input id="task-due-date" name="dueDate" type="datetime-local" value={form.dueDate} onChange={updateField} aria-invalid={Boolean(errors.dueDate)} className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none dark:text-slate-200" />
              </div>
              {errors.dueDate && <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.dueDate}</p>}
            </div>
          </div>

          {editing && (
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 px-3.5 py-3 dark:border-slate-700">
              <span><span className="block text-sm font-medium">Mark as completed</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">You can reopen this task at any time.</span></span>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${form.isCompleted ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 dark:border-slate-600'}`}>
                {form.isCompleted && <Check size={13} strokeWidth={3} />}
                <input type="checkbox" name="isCompleted" checked={form.isCompleted} onChange={updateField} className="sr-only" />
              </span>
            </label>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={saving} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70">
              {saving && <LoaderCircle size={16} className="animate-spin" />}{saving ? 'Saving…' : editing ? 'Save task' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
