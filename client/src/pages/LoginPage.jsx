import { useState } from 'react';
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '', form: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!form.password) nextErrors.password = 'Enter your password.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      await login(form.email.trim(), form.password);
      toast.success('Welcome back.');
      navigate('/', { replace: true });
    } catch (error) {
      setErrors({ form: error.response?.data?.message || 'We could not sign you in. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your space."
      description="Pick up where you left off. Your tasks are waiting right where you left them."
      footerPrompt="New to getfly?"
      footerLink="Create an account"
      footerTo="/register"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {errors.form && <FormAlert message={errors.form} />}
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Email address</label>
          <div className={`flex h-12 items-center gap-3 rounded-xl border bg-white px-3.5 transition dark:bg-slate-900 ${errors.email ? 'border-rose-400 ring-4 ring-rose-100 dark:ring-rose-950/40' : 'border-slate-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100/70 dark:border-slate-700 dark:focus-within:ring-blue-950/50'}`}>
            <Mail size={17} className="shrink-0 text-slate-400" />
            <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
          </div>
          {errors.email && <p id="email-error" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
            <span className="text-xs text-slate-400">At least 6 characters</span>
          </div>
          <div className={`flex h-12 items-center gap-3 rounded-xl border bg-white px-3.5 transition dark:bg-slate-900 ${errors.password ? 'border-rose-400 ring-4 ring-rose-100 dark:ring-rose-950/40' : 'border-slate-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100/70 dark:border-slate-700 dark:focus-within:ring-blue-950/50'}`}>
            <LockKeyhole size={17} className="shrink-0 text-slate-400" />
            <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={updateField} placeholder="Your password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined} className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="rounded-md p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200">
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && <p id="password-error" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.password}</p>}
        </div>

        <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-md shadow-blue-600/15 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? <><LoaderCircle size={17} className="animate-spin" /> Signing in…</> : 'Sign in'}
        </button>
        <p className="text-center text-xs leading-5 text-slate-400">By continuing, you agree to keep your account credentials private.</p>
      </form>
    </AuthShell>
  );
}

function FormAlert({ message }) {
  return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">{message}</div>;
}
