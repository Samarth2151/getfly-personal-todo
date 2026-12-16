import {
  CalendarClock,
  Check,
  ListTodo,
  LockKeyhole,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const benefits = [
  { icon: ShieldCheck, title: 'Private by default', text: 'Your tasks stay in your own account.' },
  { icon: CalendarClock, title: 'Due dates that matter', text: 'Keep upcoming work in view.' },
  { icon: Search, title: 'Find it in a moment', text: 'Filter your list without the noise.' },
];

export default function AuthShell({ eyebrow, title, description, children, footerPrompt, footerLink, footerTo }) {
  return (
    <main className="min-h-screen bg-white text-slate-900 dark:bg-[#0b1220] dark:text-slate-100 lg:grid lg:grid-cols-[1.02fr_.98fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#101b2d] px-10 py-9 text-white lg:flex lg:flex-col xl:px-16">
        <div className="pointer-events-none absolute -right-32 top-12 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />

        <Link to="/login" className="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-white">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white shadow-lg shadow-blue-950/30">
            <ListTodo size={21} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">getfly<span className="text-blue-300">.</span></span>
        </Link>

        <div className="relative z-10 my-auto max-w-xl py-12">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-blue-300">A calmer way to get it done</p>
          <h2 className="max-w-lg text-4xl font-semibold leading-[1.12] tracking-[-.035em] xl:text-5xl">
            Make room for the work that matters.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-slate-300">
            A thoughtful home for your tasks, with the clarity to focus and privacy built in from the start.
          </p>

          <div className="mt-10 max-w-lg rounded-2xl border border-white/10 bg-white/[.07] p-5 shadow-2xl shadow-black/20 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Today</p>
                <p className="mt-1 text-xs text-slate-400">A little progress goes a long way.</p>
              </div>
              <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200">2 of 4 done</span>
            </div>
            <div className="mt-5 space-y-2.5">
              <PreviewTask done title="Review the project brief" meta="Completed · 9:30 AM" />
              <PreviewTask title="Prepare the weekly plan" meta="Due today · 2:00 PM" featured />
              <PreviewTask title="Share notes with the team" meta="Tomorrow · Medium priority" />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-2"><Search size={13} /> Search and filter instantly</span>
              <span className="text-blue-300">Your space</span>
            </div>
          </div>

          <div className="mt-8 grid gap-x-7 gap-y-4 sm:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-blue-200"><Icon size={16} /></span>
                <div>
                  <p className="text-xs font-semibold text-slate-100">{title}</p>
                  <p className="mt-1 text-[11px] leading-4 text-slate-400">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <LockKeyhole size={14} className="text-emerald-300" />
          <span>Private task lists. Your account, your space.</span>
        </div>
      </section>

      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-12 xl:px-20">
        <Link to="/login" className="inline-flex w-fit items-center gap-2.5 lg:hidden">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white"><ListTodo size={19} /></span>
          <span className="text-sm font-semibold tracking-tight">getfly<span className="text-blue-600">.</span></span>
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px]">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-blue-600 dark:text-blue-400">{eyebrow}</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-[-.035em] sm:text-[34px]">{title}</h1>
              <p className="mt-2.5 text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>
            </div>
            {children}
            <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {footerPrompt}{' '}
              <Link to={footerTo} className="font-semibold text-blue-700 transition hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">{footerLink}</Link>
            </p>
            <div className="mt-12 flex items-center justify-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
              <Check size={13} className="text-emerald-500" /> Secure sign-in · Your account stays yours
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function PreviewTask({ title, meta, done = false, featured = false }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl px-3 py-3 ${featured ? 'border border-blue-300/20 bg-blue-400/10' : 'bg-white/[.035]'}`}>
      <span className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border ${done ? 'border-emerald-400 bg-emerald-400 text-[#102036]' : 'border-white/25'}`}>
        {done && <Check size={12} strokeWidth={3} />}
      </span>
      <div className="min-w-0">
        <p className={`truncate text-xs font-medium ${done ? 'text-slate-400 line-through' : 'text-slate-100'}`}>{title}</p>
        <p className="mt-1 text-[10px] text-slate-400">{meta}</p>
      </div>
      {featured && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-blue-300" />}
    </div>
  );
}
