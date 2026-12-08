import { useEffect, useState, type FormEvent } from 'react';
import { User as UserIcon, Mail, Loader2, RotateCcw } from 'lucide-react';
import type { User, UpdateProfileData } from '../../types/user.types';

interface ProfileDetailsCardProps {
  user: User;
  isSaving?: boolean;
  onUpdateProfile: (payload: UpdateProfileData) => Promise<void> | void;
}

export function ProfileDetailsCard({
  user,
  isSaving = false,
  onUpdateProfile,
}: ProfileDetailsCardProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setFieldError(null);
  }, [user.id, user.name, user.email]);

  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  const hasChanges =
    trimmedName !== user.name || trimmedEmail !== user.email;

  const handleReset = () => {
    setName(user.name);
    setEmail(user.email);
    setFieldError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldError(null);

    if (!trimmedName) {
      setFieldError('Please enter your full name.');
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFieldError('Please enter a valid email address.');
      return;
    }

    if (!hasChanges) {
      setFieldError('No changes to save.');
      return;
    }

    const payload: UpdateProfileData = {};
    if (trimmedName !== user.name) {
      payload.name = trimmedName;
    }
    if (trimmedEmail !== user.email) {
      payload.email = trimmedEmail;
    }

    await onUpdateProfile(payload);
  };

  return (
    <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="pb-4 border-b border-slate-100">
        <h2 className="text-sm sm:text-base font-bold text-slate-900">
          Profile Information
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Update your personal details and contact email address
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {/* FULL NAME */}
        <div>
          <label
            htmlFor="account-name"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Full Name
          </label>
          <div className="relative">
            <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="account-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              disabled={isSaving}
              placeholder="Your full name"
              className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60 transition-colors"
            />
          </div>
        </div>

        {/* EMAIL ADDRESS */}
        <div>
          <label
            htmlFor="account-email"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="account-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              disabled={isSaving}
              placeholder="you@example.com"
              className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60 transition-colors"
            />
          </div>
        </div>

        {/* INLINE VALIDATION MESSAGE */}
        {fieldError && (
          <p className="text-xs font-medium text-rose-600">{fieldError}</p>
        )}

        {/* ACTIONS */}
        <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
          {hasChanges && (
            <button
              type="button"
              disabled={isSaving}
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="submit"
            disabled={isSaving || !hasChanges}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}