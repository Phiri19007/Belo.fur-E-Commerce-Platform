import { useState, type SyntheticEvent } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface SettingsTabProps {
  onSave: (message: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

function SettingsTab({ onSave }: SettingsTabProps) {
  // Storefront settings state
  const [storeName, setStoreName] = useState('Belo.fur');
  const [supportEmail, setSupportEmail] = useState('concierge@belofur.com');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('250');
  const [lowStockAlert, setLowStockAlert] = useState(true);
  const [autoConfirmOrders, setAutoConfirmOrders] = useState(false);

  // Password update state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const handleStoreSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSave('Storefront settings saved', 'success');
  };

  const handlePasswordSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      onSave('Please fill in all password fields', 'warning');
      return;
    }

    if (newPassword.length < 8) {
      onSave('New password must be at least 8 characters', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      onSave('New passwords do not match', 'error');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onSave('Password updated successfully', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
      {/* 1. Storefront Configuration (Left Column) */}
      <form
        onSubmit={handleStoreSubmit}
        className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
      >
        <div>
          <h2 className="text-sm font-bold text-slate-900">Storefront Configuration</h2>
          <p className="text-slate-400 mt-0.5">
            Manage general store details, shipping thresholds, and operational alerts
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Brand Name</label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:border-slate-950 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Support Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:border-slate-950 focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1.5">
            Free Delivery Minimum Order (USD)
          </label>
          <input
            type="number"
            value={freeShippingThreshold}
            onChange={(e) => setFreeShippingThreshold(e.target.value)}
            className="w-full sm:w-60 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:border-slate-950 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="flex items-center justify-between cursor-pointer py-1">
            <div>
              <p className="font-semibold text-slate-800">Low Stock Notifications</p>
              <p className="text-[11px] text-slate-400">
                Highlight catalog items when inventory drops to 5 units or fewer
              </p>
            </div>
            <input
              type="checkbox"
              checked={lowStockAlert}
              onChange={(e) => setLowStockAlert(e.target.checked)}
              className="w-4 h-4 accent-slate-950 rounded"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer py-1">
            <div>
              <p className="font-semibold text-slate-800">Auto-Dispatch Warehouse Slips</p>
              <p className="text-[11px] text-slate-400">
                Automatically send packing manifests upon successful payment
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoConfirmOrders}
              onChange={(e) => setAutoConfirmOrders(e.target.checked)}
              className="w-4 h-4 accent-slate-950 rounded"
            />
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-slate-950 text-white font-semibold hover:bg-slate-800 transition-colors"
          >
            Save Storefront Settings
          </button>
        </div>
      </form>

      {/* 2. Account Security (Right Column) */}
      <form
        onSubmit={handlePasswordSubmit}
        className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Account Security</h2>
            <p className="text-slate-400 mt-0.5">
              Update your dashboard access password
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700 shrink-0">
            <Lock className="w-4 h-4" />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1.5">Current Password</label>
          <div className="relative flex items-center">
            <input
              type={showCurrent ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full border border-slate-200 rounded-xl pl-3.5 pr-10 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              className="absolute right-3 text-slate-400 hover:text-slate-700 transition-colors"
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1.5">New Password</label>
          <div className="relative flex items-center">
            <input
              type={showNew ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className="w-full border border-slate-200 rounded-xl pl-3.5 pr-10 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              className="absolute right-3 text-slate-400 hover:text-slate-700 transition-colors"
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1.5">
            Confirm New Password
          </label>
          <input
            type={showNew ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none transition-colors"
          />
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-slate-950 text-white font-semibold hover:bg-slate-800 transition-colors"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}

export default SettingsTab;