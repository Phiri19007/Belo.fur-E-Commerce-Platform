
import { useState } from 'react';
import { isAxiosError } from 'axios';

import LoginForm from './auth/LoginForm';
import RegisterForm from './auth/RegisterForm';

import { useAuthStore } from '../stores/authStore';
import { useUserStore } from '../stores/userStore';

import type { ApiErrorResponse } from '../types/api.types';

type AuthTab = 'login' | 'register';
type ToastType = 'success' | 'error' | 'warning' | 'info';

interface AuthFormPanelProps {
  onNotify: (message: string, type?: ToastType) => void;
  onOpenForgotModal: () => void;
  onAuthSuccess?: (user: { name: string; email: string }) => void;
}

function AuthFormPanel({
  onNotify,
  onOpenForgotModal,
  onAuthSuccess,
}: AuthFormPanelProps) {

  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [isLoading, setIsLoading] = useState(false);

  // Zustand authentication actions
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);

  // Zustand user actions
  const fetchUser = useUserStore((state) => state.fetchUser);

  // Extract Laravel API error messages
  const getErrorMessage = (error: unknown): string => {
    if (isAxiosError<ApiErrorResponse>(error)) {
      const errors = error.response?.data?.errors;

      if (errors) {
        const firstError = Object.values(errors)[0]?.[0];

        if (firstError) {
          return firstError;
        }
      }

      return (
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.'
      );
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Something went wrong. Please try again.';
  };

  // ==========================================
  // LOGIN
  // ==========================================
  const handleLogin = async (email: string, pass: string) => {

    if (!email.trim() || !pass) {
      onNotify('Please enter both email and password.', 'warning');
      return;
    }

    try {
      setIsLoading(true);

      // Call Laravel login API
      await login({
        email: email.trim(),
        password: pass,
      });


      // Fetch authenticated user from Laravel
      const user = await fetchUser();


      onNotify('Signed in successfully. Welcome back!', 'success');

      onAuthSuccess?.({
        name: user.name,
        email: user.email,
      });

    } catch (error) {
    

      onNotify(getErrorMessage(error), 'error');

    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // REGISTER
  // ==========================================
  const handleRegister = async (
    name: string,
    email: string,
    pass: string,
    terms: boolean
  ) => {

    if (!name.trim() || !email.trim() || !pass) {
      onNotify('Please complete all required fields.', 'warning');
      return;
    }

    if (pass.length < 8) {
      onNotify('Password must be at least 8 characters long.', 'warning');
      return;
    }

    if (!terms) {
      onNotify('Please accept the Terms & Conditions to proceed.', 'warning');
      return;
    }

    try {
      setIsLoading(true);



      // Call Laravel registration API
      await register({
        name: name.trim(),
        email: email.trim(),
        password: pass,
        password_confirmation: pass,
      });



      // Fetch newly registered user
      const user = await fetchUser();


      onNotify(
        'Account created successfully. Welcome to Belo.fur!',
        'success'
      );

      onAuthSuccess?.({
        name: user.name,
        email: user.email,
      });

    } catch (error) {

      onNotify(getErrorMessage(error), 'error');

    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // SOCIAL AUTHENTICATION
  // ==========================================
  const handleSocialAuth = (provider: 'Google' | 'Apple') => {
    onNotify(
      `${provider} authentication is not configured yet.`,
      'info'
    );
  };

  return (
    <div className="lg:col-span-6 p-8 sm:p-12 md:p-14 flex flex-col justify-center items-center bg-white">

      <div className="w-full max-w-105 mx-auto">

        {/* Tab Navigation */}
        <div
          className="flex border-b border-slate-200 mb-8"
          role="tablist"
          aria-label="Account access options"
        >

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'login'}
            disabled={isLoading}
            onClick={() => setActiveTab('login')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors mr-8 focus:outline-none ${
              activeTab === 'login'
                ? 'border-slate-950 text-slate-950'
                : 'border-transparent text-slate-400 hover:text-slate-800'
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'register'}
            disabled={isLoading}
            onClick={() => setActiveTab('register')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors focus:outline-none ${
              activeTab === 'register'
                ? 'border-slate-950 text-slate-950'
                : 'border-transparent text-slate-400 hover:text-slate-800'
            }`}
          >
            Create Account
          </button>

        </div>

        {/* Login Form */}
        {activeTab === 'login' ? (

          <LoginForm
            isLoading={isLoading}
            onLogin={handleLogin}
            onOpenForgotModal={onOpenForgotModal}
            onSwitchToRegister={() => setActiveTab('register')}
            onSocialAuth={handleSocialAuth}
          />

        ) : (

          /* Registration Form */
          <RegisterForm
            isLoading={isLoading}
            onRegister={handleRegister}
            onSwitchToLogin={() => setActiveTab('login')}
          />

        )}

      </div>
    </div>
  );
}

export default AuthFormPanel;
