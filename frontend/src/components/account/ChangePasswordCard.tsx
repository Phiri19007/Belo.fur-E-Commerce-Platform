import { useState, type FormEvent } from 'react';
import { Lock, Loader2 } from 'lucide-react';

interface ChangePasswordCardProps {
  isSaving?: boolean;
  onChangePassword: (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => Promise<void>;
}

export function ChangePasswordCard({
  isSaving = false,
  onChangePassword,
}: ChangePasswordCardProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldError(null);

    if (!currentPassword) {
      setFieldError('Please enter your current password.');
      return;
    }

    if (password.length < 8) {
      setFieldError('New password must be at least 8 characters.');
      return;
    }

    if (password !== passwordConfirmation) {
      setFieldError('New password confirmation does not match.');
      return;
    }

    try {
      await onChangePassword({
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      });

      setCurrentPassword('');
      setPassword('');
      setPasswordConfirmation('');
    } catch {
      // Handled in parent banner & toast
    }
  };

  return (
    <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="pb-4 border-b border-slate-100">
        <h2 className="text-sm sm:text-base font-bold text-slate-900">
          Security & Password
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Update your password to keep your account secure
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="current-password"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Current Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              disabled={isSaving}
              placeholder="••••••••"
              className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60 transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="new-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldError) setFieldError(null);
                }}
                disabled={isSaving}
                placeholder="Min. 8 characters"
                className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="confirm-password"
                type="password"
                value={passwordConfirmation}
                onChange={(e) => {
                  setPasswordConfirmation(e.target.value);
                  if (fieldError) setFieldError(null);
                }}
                disabled={isSaving}
                placeholder="Re-enter new password"
                className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60 transition-colors"
              />
            </div>
          </div>
        </div>

        {fieldError && (
          <p className="text-xs font-medium text-rose-600">{fieldError}</p>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSaving ? 'Updating...' : 'Update Password'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}