import { useState, type SubmitEvent } from 'react';
import { Loader2 } from 'lucide-react';
import FormInput from '../ui/FormInput';
import SocialAuth from './SocialAuth';

interface LoginFormProps {
  isLoading: boolean;
  onLogin: (email: string, pass: string) => void;
  onOpenForgotModal: () => void;
  onSwitchToRegister: () => void;
  onSocialAuth: (provider: 'Google' | 'Apple') => void;
}

function LoginForm({
  isLoading,
  onLogin,
  onOpenForgotModal,
  onSwitchToRegister,
  onSocialAuth,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div role="tabpanel">
      <div className="mb-6">
        <span className="text-eyebrow">Member Access</span>
        <h1 className="text-section-title mt-1">Welcome back.</h1>
        <p className="text-body-sm text-slate-600 mt-1.5">
          Sign in to access your orders, saved items, and account preferences.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormInput
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
        />

        <FormInput
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          rightAction={
            <button
              type="button"
              onClick={onOpenForgotModal}
              className="text-xs text-slate-500 hover:text-slate-900 transition-colors font-medium focus:outline-none"
            >
              Forgot password?
            </button>
          }
        />

        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="text-btn-label w-full h-12 bg-[#111827] hover:bg-slate-800 disabled:opacity-70 text-white rounded-xl transition-colors shadow-sm flex items-center justify-center space-x-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In</span>}
          </button>
        </div>
      </form>

      <SocialAuth onSocialAuth={onSocialAuth} />

      <p className="mt-8 text-center text-xs text-slate-500">
        New to Belo.fur?
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-slate-950 font-bold hover:underline ml-1"
        >
          Create an account
        </button>
      </p>
    </div>
  );
}

export default LoginForm;