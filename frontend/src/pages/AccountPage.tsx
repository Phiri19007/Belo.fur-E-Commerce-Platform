import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, AlertCircle, Loader2 } from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import Toast from '../components/Toast';
import { ProfileDetailsCard } from '../components/account/ProfileDetailsCard';
import { ChangePasswordCard } from '../components/account/ChangePasswordCard';
import { AccountOverviewCard } from '../components/account/AccountOverviewCard';

import { useUserStore } from '../stores/userStore';
import type { UpdateProfileData } from '../types/user.types';

const extractErrorMessage = (err: unknown, fallback: string): string => {
  const apiErr = err as {
    response?: {
      data?: { message?: string; errors?: Record<string, string[]> };
    };
    message?: string;
  };

  const firstValidationError = apiErr.response?.data?.errors
    ? Object.values(apiErr.response.data.errors).flat()[0]
    : undefined;

  return (
    firstValidationError ||
    apiErr.response?.data?.message ||
    apiErr.message ||
    fallback
  );
};

export default function AccountPage() {
  const user = useUserStore((state) => state.user);
  const initialized = useUserStore((state) => state.initialized);
  const updateProfile = useUserStore((state) => state.updateProfile);
  const changePassword = useUserStore((state) => state.changePassword);

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setIsToastVisible(true);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setIsToastVisible(false);
    }, 2500);
  }, []);

  const handleUpdateProfile = async (payload: UpdateProfileData) => {
    try {
      setIsSavingProfile(true);
      setBannerError(null);

      await updateProfile(payload);
      showToast('Profile updated successfully.');
    } catch (err: unknown) {
      const message = extractErrorMessage(err, 'Failed to update profile.');
      setBannerError(message);
      showToast(message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => {
    try {
      setIsChangingPassword(true);
      setBannerError(null);

      await changePassword(payload);
      showToast('Password updated successfully.');
    } catch (err: unknown) {
      const message = extractErrorMessage(err, 'Failed to change password.');
      setBannerError(message);
      showToast(message);
      throw err;
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="bg-white text-slate-800 font-sans antialiased min-h-screen flex flex-col justify-between">
      <Toast message={toastMessage} visible={isToastVisible} />

      <div>
        <Header />

        {/* BREADCRUMB */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-slate-400 flex items-center space-x-2 font-medium"
          >
            <Link to="/" className="hover:text-slate-700 transition-colors">
              Home
            </Link>

            <ChevronRight className="w-3 h-3 text-slate-300" />

            <span className="text-slate-800 font-semibold">My Profile</span>
          </nav>
        </div>

        {/* MAIN CONTENT */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-2">
          <div className="pb-7 border-b border-slate-200/80">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Account Settings
            </p>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 mt-1">
              My Profile
            </h1>
          </div>

          {bannerError && (
            <div className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-rose-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{bannerError}</span>
              </div>
              <button
                type="button"
                onClick={() => setBannerError(null)}
                className="text-xs font-semibold text-rose-700 underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {!initialized || !user ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-slate-400" />
              <p className="text-xs text-slate-400">Loading account...</p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-6">
                <ProfileDetailsCard
                  user={user}
                  isSaving={isSavingProfile}
                  onUpdateProfile={handleUpdateProfile}
                />

                <ChangePasswordCard
                  isSaving={isChangingPassword}
                  onChangePassword={handleChangePassword}
                />
              </div>

              <div className="lg:col-span-4">
                <AccountOverviewCard user={user} />
              </div>
            </div>
          )}
        </main>
      </div>

      <Footer onShowToast={showToast} />
    </div>
  );
}