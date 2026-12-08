import { useState, type SubmitEvent } from 'react';
import { X } from 'lucide-react';
import FormInput from './ui/FormInput';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitEmail: (email: string) => void;
  onError: (message: string) => void;
}

function ForgotPasswordModal({
  isOpen,
  onClose,
  onSubmitEmail,
  onError,
}: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) {
      onError('Please enter your email address.');
      return;
    }
    onSubmitEmail(email.trim());
    setEmail('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-forgot-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-md w-full shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <h3 id="modal-forgot-title" className="text-section-title text-xl sm:text-2xl">
            Reset Password
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-body-sm text-slate-600 mb-5">
          Enter your registered email address below. We will send you instructions to reset your password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormInput
            id="forgot-email"
            label="Email address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="h-11"
          />

          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="text-btn-label px-5 py-2.5 bg-[#111827] hover:bg-slate-800 text-white rounded-xl transition-colors"
            >
              Send Reset Link
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ForgotPasswordModal;