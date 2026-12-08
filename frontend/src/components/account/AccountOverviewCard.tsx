import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  LayoutDashboard,
  CheckCircle2,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import type { User } from '../../types/user.types';

interface AccountOverviewCardProps {
  user: User;
}

const formatMemberDate = (isoDate: string) => {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export function AccountOverviewCard({ user }: AccountOverviewCardProps) {
  const isVerified = Boolean(user.email_verified_at);
  const isCustomer = user.role === 'customer';
  const isAdmin = user.role === 'admin';

  return (
    <aside className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
      {/* IDENTITY SUMMARY */}
      <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-base flex items-center justify-center shrink-0">
          {user.name.trim().charAt(0).toUpperCase() || 'U'}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 truncate">
            {user.name}
          </p>
          <p className="text-xs text-slate-400 truncate mt-0.5">
            {user.email}
          </p>
        </div>
      </div>

      {/* ACCOUNT METADATA */}
      <div className="space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>Account Role</span>
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize bg-slate-100 text-slate-800 border border-slate-200">
            {user.role}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            {isVerified ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span>Email Status</span>
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
              isVerified
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {isVerified ? 'Verified' : 'Unverified'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Member Since</span>
          </span>
          <span className="font-semibold text-slate-800">
            {formatMemberDate(user.created_at)}
          </span>
        </div>
      </div>

      {/* QUICK NAVIGATION */}
      <div className="pt-4 border-t border-slate-100 space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Quick Links
        </p>

        {isCustomer && (
          <Link
            to="/account/history"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>Order History</span>
            </span>
            <span className="text-slate-400">→</span>
          </Link>
        )}

        {isAdmin && (
          <Link
            to="/dashboard"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-slate-400" />
              <span>Admin Dashboard</span>
            </span>
            <span className="text-slate-400">→</span>
          </Link>
        )}
      </div>
    </aside>
  );
}