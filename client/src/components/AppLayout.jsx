import { useState } from 'react';
import { Check, ChevronDown, ClipboardList, LogOut, Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

function initials(name = '') {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';
}

const navItems = [
  { to: '/', label: 'Tasks', icon: ClipboardList, end: true },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-900 transition-colors dark:bg-[#0b1220] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-[#0e1727]/90">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7 lg:px-10">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden">
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <NavLink to="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20"><Check size={20} strokeWidth={2.8} /></span>
              <span className="text-[15px] font-semibold tracking-tight">getfly<span className="text-blue-600">.</span></span>
            </NavLink>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <NavLink to="/profile" className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition hover:bg-slate-50 dark:hover:bg-slate-800/70">
              <span style={{ backgroundColor: user?.avatarColor || '#2563eb' }} className="grid h-8 w-8 place-items-center rounded-full text-[11px] font-semibold text-white ring-2 ring-white dark:ring-slate-900">{initials(user?.name)}</span>
              <span className="hidden max-w-32 truncate text-sm font-medium text-slate-700 dark:text-slate-200 sm:block">{user?.name}</span>
              <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
            </NavLink>
            <span className="hidden h-6 w-px bg-slate-200 dark:bg-slate-700 sm:block" />
            <button type="button" onClick={handleLogout} className="inline-flex h-9 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/30 dark:hover:text-rose-300">
              <LogOut size={16} /><span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <nav className="border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#0e1727] md:hidden">
          <NavigationItems onNavigate={() => setMobileMenuOpen(false)} />
        </nav>
      )}

      <div className="mx-auto grid min-h-[calc(100vh-69px)] max-w-[1440px] grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="hidden border-r border-slate-200/80 px-5 py-8 dark:border-slate-800 md:flex md:flex-col lg:px-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[.17em] text-slate-400">Workspace</p>
          <NavigationItems />
          <div className="mt-auto rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 dark:border-blue-900/50 dark:from-blue-950/40 dark:to-slate-900">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-300"><Check size={16} /></span>
            <p className="mt-3 text-sm font-semibold">A space of your own</p>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Your task list is private to your account.</p>
          </div>
        </aside>

        <main className="min-w-0 px-4 py-7 sm:px-7 sm:py-9 lg:px-11 lg:py-11">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function NavigationItems({ onNavigate }) {
  return (
    <div className="flex gap-2 md:flex-col">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'}`}
        >
          <Icon size={17} />{label}
        </NavLink>
      ))}
    </div>
  );
}
