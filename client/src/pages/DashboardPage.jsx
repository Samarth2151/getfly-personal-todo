import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, ListTodo, Plus, RotateCw, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { createTask, deleteTask as removeTask, getTasks, toggleTask as toggleTaskRequest, updateTask } from '../api/tasks.js';
import OverviewCards from '../components/tasks/OverviewCards.jsx';
import QuickCaptureBar from '../components/tasks/QuickCaptureBar.jsx';
import TaskFilterBar from '../components/tasks/TaskFilterBar.jsx';
import TaskItem from '../components/tasks/TaskItem.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY_STATS = { total: 0, completed: 0, pending: 0, overdue: 0, upcoming: 0 };

function isEditableTarget(target) {
  return target instanceof HTMLElement && (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  );
}

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

function adjustStatsForToggle(stats, task, nextCompleted) {
  const next = { ...stats };
  const wasCompleted = task.isCompleted === true;
  const isPending = !wasCompleted;
  if (wasCompleted === nextCompleted) return next;

  next.completed = Math.max(0, (next.completed || 0) + (nextCompleted ? 1 : -1));
  next.pending = Math.max(0, (next.pending || 0) + (nextCompleted ? -1 : 1));
  if (isPending) {
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    if (dueDate < now) next.overdue = Math.max(0, (next.overdue || 0) - 1);
    if (dueDate >= now && dueDate <= new Date(now.getTime() + 48 * 60 * 60 * 1000)) {
      next.upcoming = Math.max(0, (next.upcoming || 0) - 1);
    }
  } else {
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    if (dueDate < now) next.overdue = (next.overdue || 0) + 1;
    if (dueDate >= now && dueDate <= new Date(now.getTime() + 48 * 60 * 60 * 1000)) {
      next.upcoming = (next.upcoming || 0) + 1;
    }
  }
  return next;
}

function adjustStatsForDelete(stats, task) {
  const next = { ...stats, total: Math.max(0, (stats.total || 0) - 1) };
  if (task.isCompleted === true) {
    next.completed = Math.max(0, (stats.completed || 0) - 1);
  } else {
    next.pending = Math.max(0, (stats.pending || 0) - 1);
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    if (dueDate < now) next.overdue = Math.max(0, (stats.overdue || 0) - 1);
    if (dueDate >= now && dueDate <= new Date(now.getTime() + 48 * 60 * 60 * 1000)) {
      next.upcoming = Math.max(0, (stats.upcoming || 0) - 1);
    }
  }
  return next;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modal, setModal] = useState({ open: false, task: null });
  const [togglingIds, setTogglingIds] = useState(() => new Set());
  const requestSequence = useRef(0);
  const searchRef = useRef(null);

  const loadTasks = useCallback(async ({ quiet = false } = {}) => {
    const requestId = ++requestSequence.current;
    if (!quiet) setLoading(true);
    setLoadError('');
    try {
      const result = await getTasks({ search, priority, status, sort });
      if (requestId === requestSequence.current) {
        setTasks(result.tasks);
        setStats({ ...EMPTY_STATS, ...result.stats });
      }
      return result;
    } catch (error) {
      if (requestId === requestSequence.current) setLoadError(getErrorMessage(error, 'We could not load your tasks.'));
      return null;
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [search, priority, status, sort]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const openCreateModal = useCallback(() => setModal({ open: true, task: null }), []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && modal.open) {
        event.preventDefault();
        setModal({ open: false, task: null });
        return;
      }
      if (modal.open) return;
      if (isEditableTarget(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        openCreateModal();
      } else if (event.key === '/') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modal.open, openCreateModal]);

  function updateFilter(key, value) {
    if (key === 'search') setSearch(value);
    if (key === 'priority') setPriority(value);
    if (key === 'status') setStatus(value);
    if (key === 'sort') setSort(value);
  }

  function resetFilters() {
    setSearch('');
    setPriority('all');
    setStatus('all');
    setSort('newest');
  }

  async function handleQuickCreate(payload) {
    try {
      await createTask(payload);
      toast.success('Task added.');
      await loadTasks({ quiet: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not add this task.'));
      throw error;
    }
  }

  async function handleModalSave(payload) {
    try {
      if (modal.task) {
        await updateTask(modal.task._id, payload);
        toast.success('Task updated.');
      } else {
        await createTask(payload);
        toast.success('Task created.');
      }
      await loadTasks({ quiet: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not save this task.'));
      throw error;
    }
  }

  async function handleToggle(task) {
    const wasCompleted = task.isCompleted === true;
    const nextCompleted = !wasCompleted;
    const previousStats = stats;
    setTogglingIds((current) => new Set(current).add(task._id));
    setTasks((current) => current.map((item) => item._id === task._id
      ? { ...item, isCompleted: nextCompleted, completedAt: nextCompleted ? new Date().toISOString() : null }
      : item));
    setStats((current) => adjustStatsForToggle(current, task, nextCompleted));

    try {
      const updated = await toggleTaskRequest(task._id);
      setTasks((current) => current.map((item) => item._id === task._id ? updated : item));
      toast.success(updated.isCompleted ? 'Task completed.' : 'Task reopened.');
      await loadTasks({ quiet: true });
    } catch (error) {
      setTasks((current) => current.map((item) => item._id === task._id ? task : item));
      setStats(previousStats);
      toast.error(getErrorMessage(error, 'Could not update this task.'));
    } finally {
      setTogglingIds((current) => {
        const next = new Set(current);
        next.delete(task._id);
        return next;
      });
    }
  }

  async function handleDelete(taskId) {
    const task = tasks.find((item) => item._id === taskId);
    if (!task) return;
    const previousTasks = tasks;
    const previousStats = stats;
    setTasks((current) => current.filter((item) => item._id !== taskId));
    setStats((current) => adjustStatsForDelete(current, task));
    try {
      await removeTask(taskId);
      toast.success('Task deleted.');
      await loadTasks({ quiet: true });
    } catch (error) {
      setTasks(previousTasks);
      setStats(previousStats);
      toast.error(getErrorMessage(error, 'Could not delete this task.'));
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  const filters = { search, priority, status, sort };
  const isFiltered = Boolean(search.trim()) || priority !== 'all' || status !== 'all';

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-300"><span className="grid h-6 w-6 place-items-center rounded-lg bg-blue-50 dark:bg-blue-950/50"><ListTodo size={14} /></span> Your workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-.035em] sm:text-[34px]">Good to see you, {firstName}.</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">A little clarity for everything on your plate.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:inline-flex">
            <CalendarDays size={14} />{new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}
          </div>
          <button type="button" onClick={openCreateModal} className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/15 transition hover:bg-blue-700"><Plus size={16} /> New task <kbd className="ml-0.5 hidden rounded border border-white/25 px-1 py-0.5 text-[9px] font-medium text-blue-100 lg:inline">N</kbd></button>
        </div>
      </div>

      <div className="space-y-4">
        <QuickCaptureBar onCreate={handleQuickCreate} />
        <OverviewCards stats={stats} status={status} onStatusChange={setStatus} />
        <TaskFilterBar filters={filters} onChange={updateFilter} onReset={resetFilters} searchRef={searchRef} />
      </div>

      <section className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Task list</h2>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">{loading && tasks.length === 0 ? '…' : tasks.length}</span>
          </div>
          <p className="text-[11px] text-slate-400">Press <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-medium dark:border-slate-700 dark:bg-slate-900">/</kbd> to search <span className="mx-1">·</span> <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-medium dark:border-slate-700 dark:bg-slate-900">N</kbd> to create</p>
        </div>

        {loadError && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
            <span>{loadError}</span>
            <button type="button" onClick={() => loadTasks()} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/40"><RotateCw size={13} /> Try again</button>
          </div>
        )}

        {loading && tasks.length === 0 ? (
          <TaskListSkeleton />
        ) : tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                onToggle={handleToggle}
                toggling={togglingIds.has(task._id)}
                onEdit={(taskToEdit) => setModal({ open: true, task: taskToEdit })}
                onDelete={handleDelete}
              />
            ))}
            {loading && <p className="flex items-center justify-center gap-2 py-2 text-xs text-slate-400"><RotateCw size={13} className="animate-spin" />Updating list…</p>}
          </div>
        ) : loadError ? (
          <EmptyState icon={RotateCw} title="Your list is ready when you are" message="We couldn’t load tasks just now. Try again in a moment." action={<button type="button" onClick={() => loadTasks()} className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700"><RotateCw size={14} /> Retry</button>} />
        ) : isFiltered ? (
          <EmptyState icon={SlidersHorizontal} title="No tasks match these filters" message="Try a different search or reset your filters to see more tasks." action={<button type="button" onClick={resetFilters} className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"><RotateCw size={14} /> Reset filters</button>} />
        ) : (
          <EmptyState icon={ListTodo} title="Your next step starts here" message="Add a task above or create one with the N shortcut. Your list stays private to your account." action={<button type="button" onClick={openCreateModal} className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white transition hover:bg-blue-700"><Plus size={14} /> Create your first task</button>} />
        )}
      </section>

      {modal.open && <TaskModal key={modal.task?._id || 'new-task'} task={modal.task} onClose={() => setModal({ open: false, task: null })} onSave={handleModalSave} />}
    </div>
  );
}

function TaskListSkeleton() {
  return (
    <div aria-label="Loading tasks" className="space-y-3">
      {[0, 1, 2].map((item) => (
        <div key={item} className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex gap-3.5"><span className="mt-0.5 h-[22px] w-[22px] rounded-full bg-slate-100 dark:bg-slate-800" /><div className="flex-1"><div className="h-3.5 w-2/5 rounded bg-slate-100 dark:bg-slate-800" /><div className="mt-3 h-3 w-3/5 rounded bg-slate-100 dark:bg-slate-800" /><div className="mt-4 flex gap-2"><span className="h-5 w-16 rounded-full bg-slate-100 dark:bg-slate-800" /><span className="h-5 w-28 rounded-full bg-slate-100 dark:bg-slate-800" /></div></div></div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"><Icon size={24} strokeWidth={1.8} /></span>
      <h3 className="mt-5 text-base font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">{message}</p>
      {action}
    </div>
  );
}
