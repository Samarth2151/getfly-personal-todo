import { useEffect, useState } from 'react';
import { Check, LoaderCircle, LockKeyhole, Mail, Save, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

const avatarColors = ['#2563eb', '#7c3aed', '#db2777', '#e11d48', '#ea580c', '#ca8a04', '#059669', '#0891b2', '#475569'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', avatarColor: user?.avatarColor || '#2563eb' });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    setProfile({ name: user?.name || '', email: user?.email || '', avatarColor: user?.avatarColor || '#2563eb' });
  }, [user]);

  function updateProfileField(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
    setProfileErrors((current) => ({ ...current, [name]: '' }));
  }

  async function submitProfile(event) {
    event.preventDefault();
    const errors = {};
    if (profile.name.trim().length < 2 || profile.name.trim().length > 80) errors.name = 'Use a name between 2 and 80 characters.';
    if (!emailPattern.test(profile.email.trim())) errors.email = 'Enter a valid email address.';
    if (Object.keys(errors).length) {
      setProfileErrors(errors);
      return;
    }

    setProfileLoading(true);
    setProfileErrors({});
    try {
      const updatedUser = await updateProfile({ ...profile, name: profile.name.trim(), email: profile.email.trim() });
      setProfile({ name: updatedUser.name, email: updatedUser.email, avatarColor: updatedUser.avatarColor });
      toast.success('Profile details saved.');
    } catch (error) {
      const message = error.response?.data?.message || 'Could not save your profile.';
      if (error.response?.status === 409) setProfileErrors({ email: message });
      else toast.error(message);
    } finally {
      setProfileLoading(false);
    }
  }

  function updatePasswordField(event) {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
    setPasswordErrors((current) => ({ ...current, [name]: '' }));
  }

  async function submitPassword(event) {
    event.preventDefault();
    const errors = {};
    if (!passwordForm.currentPassword) errors.currentPassword = 'Enter your current password.';
    if (passwordForm.newPassword.length < 6) errors.newPassword = 'Use at least 6 characters.';
    if (passwordForm.confirmNewPassword !== passwordForm.newPassword) errors.confirmNewPassword = 'Passwords do not match.';
    if (Object.keys(errors).length) {
      setPasswordErrors(errors);
      return;
    }

    setPasswordLoading(true);
    setPasswordErrors({});
    try {
      await changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      toast.success('Password updated successfully.');
    } catch (error) {
      const message = error.response?.data?.message || 'Could not update your password.';
      if (error.response?.status === 400) setPasswordErrors({ currentPassword: message });
      else toast.error(message);
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div>
        <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Account settings</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-.035em] sm:text-[34px]">Your profile</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Manage the details and security for your account.</p>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="border-b border-slate-100 px-5 py-5 dark:border-slate-800 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"><UserRound size={18} /></span>
            <div>
              <h2 className="text-sm font-semibold">Profile details</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Choose how you appear in your workspace.</p>
            </div>
          </div>
        </div>
        <form onSubmit={submitProfile} className="space-y-5 px-5 py-6 sm:px-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <ProfileField id="profile-name" label="Name" icon={UserRound} error={profileErrors.name}>
              <input id="profile-name" name="name" value={profile.name} onChange={updateProfileField} autoComplete="name" aria-invalid={Boolean(profileErrors.name)} className="h-full w-full bg-transparent text-sm outline-none" />
            </ProfileField>
            <ProfileField id="profile-email" label="Email address" icon={Mail} error={profileErrors.email}>
              <input id="profile-email" name="email" type="email" value={profile.email} onChange={updateProfileField} autoComplete="email" aria-invalid={Boolean(profileErrors.email)} className="h-full w-full bg-transparent text-sm outline-none" />
            </ProfileField>
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-slate-700 dark:text-slate-300">Avatar color</legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {avatarColors.map((color) => (
                <label key={color} className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-full ring-offset-2 transition hover:scale-105 dark:ring-offset-slate-900" title={color}>
                  <input className="peer sr-only" type="radio" name="avatarColor" value={color} checked={profile.avatarColor === color} onChange={updateProfileField} aria-label={`Choose avatar color ${color}`} />
                  <span style={{ backgroundColor: color }} className="grid h-8 w-8 place-items-center rounded-full text-white ring-2 ring-transparent transition peer-checked:ring-slate-900 peer-focus-visible:ring-blue-500 dark:peer-checked:ring-white">
                    {profile.avatarColor === color && <Check size={15} strokeWidth={3} />}
                  </span>
                </label>
              ))}
              <span style={{ backgroundColor: profile.avatarColor }} className="ml-auto grid h-9 w-9 place-items-center rounded-full text-[11px] font-semibold text-white">{profile.name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase() || 'U'}</span>
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <p className="text-xs text-slate-400">Changes are saved to your account.</p>
            <button type="submit" disabled={profileLoading} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-70">
              {profileLoading ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={15} />}{profileLoading ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="border-b border-slate-100 px-5 py-5 dark:border-slate-800 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300"><LockKeyhole size={18} /></span>
            <div>
              <h2 className="text-sm font-semibold">Change password</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Use a password with at least 6 characters.</p>
            </div>
          </div>
        </div>
        <form onSubmit={submitPassword} className="space-y-5 px-5 py-6 sm:px-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <ProfileField id="currentPassword" label="Current password" type="password" error={passwordErrors.currentPassword}>
              <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" value={passwordForm.currentPassword} onChange={updatePasswordField} aria-invalid={Boolean(passwordErrors.currentPassword)} className="h-full w-full bg-transparent text-sm outline-none" />
            </ProfileField>
            <div className="hidden sm:block" />
            <ProfileField id="newPassword" label="New password" type="password" error={passwordErrors.newPassword}>
              <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" value={passwordForm.newPassword} onChange={updatePasswordField} aria-invalid={Boolean(passwordErrors.newPassword)} className="h-full w-full bg-transparent text-sm outline-none" />
            </ProfileField>
            <ProfileField id="confirmNewPassword" label="Confirm new password" type="password" error={passwordErrors.confirmNewPassword}>
              <input id="confirmNewPassword" name="confirmNewPassword" type="password" autoComplete="new-password" value={passwordForm.confirmNewPassword} onChange={updatePasswordField} aria-invalid={Boolean(passwordErrors.confirmNewPassword)} className="h-full w-full bg-transparent text-sm outline-none" />
            </ProfileField>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <p className="text-xs text-slate-400">You’ll stay signed in on this device.</p>
            <button type="submit" disabled={passwordLoading} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
              {passwordLoading ? <LoaderCircle size={16} className="animate-spin" /> : <LockKeyhole size={15} />}{passwordLoading ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ProfileField({ id, label, icon: Icon, error, type, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className={`flex h-11 items-center gap-3 rounded-xl border bg-white px-3.5 transition dark:bg-slate-950/70 ${error ? 'border-rose-400 ring-4 ring-rose-100 dark:ring-rose-950/40' : 'border-slate-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100/60 dark:border-slate-700 dark:focus-within:ring-blue-950/50'}`}>
        {Icon && <Icon size={16} className="shrink-0 text-slate-400" />}
        {type === 'password' && <LockKeyhole size={16} className="shrink-0 text-slate-400" />}
        {children}
      </div>
      {error && <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
