import { useState, type SubmitEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import FormInput from '../ui/FormInput';

interface RegisterFormProps {
  isLoading: boolean;
  onRegister: (name: string, email: string, pass: string, terms: boolean) => void;
  onSwitchToLogin: () => void;
}

function RegisterForm({
  isLoading,
  onRegister,
  onSwitchToLogin,
}: RegisterFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    onRegister(name, email, password, terms);
  };

  return (
    <div role="tabpanel">
      <div className="mb-6">
        <span className="text-eyebrow">Join Studio Belo</span>
        <h1 className="text-section-title mt-1">Create an account.</h1>
        <p className="text-body-sm text-slate-600 mt-1.5">
          Join Belo.fur for complimentary interior consultations and order tracking.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormInput
          id="reg-name"
          label="Full name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Eleanor Vance"
        />

        <FormInput
          id="reg-email"
          label="Email address"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
        />

        <FormInput
          id="reg-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
        />

        <div className="pt-1">
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              required
              className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900 w-4 h-4 cursor-pointer"
            />
            <span className="text-xs text-slate-600 leading-normal">
              I agree to the Belo.fur{' '}
              <Link to="/terms" className="text-slate-950 font-semibold underline hover:opacity-80">
                Terms & Conditions
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-slate-950 font-semibold underline hover:opacity-80">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="text-btn-label w-full h-12 bg-[#111827] hover:bg-slate-800 disabled:opacity-70 text-white rounded-xl transition-colors shadow-sm flex items-center justify-center space-x-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Create Account</span>}
          </button>
        </div>
      </form>

      <p className="mt-8 text-center text-xs text-slate-500">
        Already have an account?
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-slate-950 font-bold hover:underline ml-1"
        >
          Sign in
        </button>
      </p>
    </div>
  );
}

export default RegisterForm;