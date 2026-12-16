const PRIORITY_TOKEN_PATTERN = /(^|\s)!(high|medium|med|low)\b/gi;

export function parseQuickCapture(input = '') {
  let priority = 'medium';
  let hasPriorityToken = false;
  const title = String(input)
    .replace(PRIORITY_TOKEN_PATTERN, (_match, space, token) => {
      priority = token.toLowerCase() === 'med' ? 'medium' : token.toLowerCase();
      hasPriorityToken = true;
      return space;
    })
    .replace(/\s+/g, ' ')
    .trim();

  return { title, priority, hasPriorityToken };
}

export function toDateTimeLocal(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return null;

  const [, year, month, day, hour, minute] = match.map(Number);
  const date = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) return null;

  return date.toISOString();
}

export function getDefaultDueDateTimeLocal(now = new Date()) {
  return toDateTimeLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0));
}

export function formatLocalDateTime(value, options = {}) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'No due date';
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    ...options,
  }).format(date);
}

function relativeOverdueTime(milliseconds) {
  const minutes = Math.max(1, Math.floor(milliseconds / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
}

export function getDueDateStatus(task, now = new Date()) {
  if (task?.isCompleted === true) return { label: 'Completed', state: 'completed' };

  const dueDate = task?.dueDate ? new Date(task.dueDate) : null;
  if (!dueDate || Number.isNaN(dueDate.getTime())) return { label: 'No due date', state: 'scheduled' };
  if (dueDate < now) {
    return { label: `Overdue by ${relativeOverdueTime(now - dueDate)}`, state: 'overdue' };
  }

  const dueToday = dueDate.getFullYear() === now.getFullYear() &&
    dueDate.getMonth() === now.getMonth() &&
    dueDate.getDate() === now.getDate();
  if (dueToday) return { label: 'Due Today', state: 'today' };

  if (dueDate <= new Date(now.getTime() + 48 * 60 * 60 * 1000)) {
    return {
      label: `Upcoming · ${new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(dueDate)}`,
      state: 'upcoming',
    };
  }

  return { label: formatLocalDateTime(dueDate), state: 'scheduled' };
}

export function getDueDateBadgeClass(state) {
  const classes = {
    completed: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
    overdue: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
    today: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    upcoming: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300',
    scheduled: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
  };
  return classes[state] || classes.scheduled;
}

export function getPriorityBadgeClass(priority) {
  const classes = {
    high: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
    medium: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    low: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
  };
  return classes[priority] || classes.medium;
}
