import { useState } from 'react';
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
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
    if (form.name.trim().length < 2 || form.name.trim().length > 80) nextErrors.name = 'Use a name between 2 and 80 characters.';
    if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 6) nextErrors.password = 'Use at least 6 characters.';
    if (form.confirmPassword !== form.password) nextErrors.confirmPassword = 'Passwords do not match.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      toast.success('Your private workspace is ready.');
      navigate('/', { replace: true });
    } catch (error) {
      setErrors({ form: error.response?.data?.message || 'We could not create your account. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="A fresh start"
      title="Create your account."
      description="A focused, private place for the things you want to get done."
      footerPrompt="Already have an account?"
      footerLink="Sign in"
      footerTo="/login"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errors.form && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">{errors.form}</div>}
        <Field id="name" label="Your name" icon={UserRound} error={errors.name}>
          <input id="name" name="name" type="text" autoComplete="name" value={form.name} onChange={updateField} placeholder="Alex Morgan" aria-invalid={Boolean(errors.name)} className="h-full w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
        </Field>
        <Field id="email" label="Email address" icon={Mail} error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} className="h-full w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
        </Field>
        <Field id="password" label="Password" icon={LockKeyhole} error={errors.password}>
          <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={updateField} placeholder="At least 6 characters" aria-invalid={Boolean(errors.password)} className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
          <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="rounded-md p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200">
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </Field>
        <Field id="confirmPassword" label="Confirm password" icon={LockKeyhole} error={errors.confirmPassword}>
          <input id="confirmPassword" name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.confirmPassword} onChange={updateField} placeholder="Enter it once more" aria-invalid={Boolean(errors.confirmPassword)} className="h-full w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
        </Field>
        <button type="submit" disabled={loading} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-md shadow-blue-600/15 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? <><LoaderCircle size={17} className="animate-spin" /> Creating account…</> : 'Create account'}
        </button>
        <p className="pt-1 text-center text-xs leading-5 text-slate-400">Your task list is private to your account from the moment you sign up.</p>
      </form>
    </AuthShell>
  );
}

function Field({ id, label, icon: Icon, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className={`flex h-11 items-center gap-3 rounded-xl border bg-white px-3.5 transition dark:bg-slate-900 ${error ? 'border-rose-400 ring-4 ring-rose-100 dark:ring-rose-950/40' : 'border-slate-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100/70 dark:border-slate-700 dark:focus-within:ring-blue-950/50'}`}>
        <Icon size={16} className="shrink-0 text-slate-400" />
        {children}
      </div>
      {error && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
