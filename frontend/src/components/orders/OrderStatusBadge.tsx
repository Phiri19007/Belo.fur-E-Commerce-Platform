import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from 'lucide-react';
import type { OrderStatus, PaymentStatus } from '../../types/order.types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<
    OrderStatus,
    { bg: string; text: string; border: string; icon: typeof Clock; label: string }
  > = {
    pending: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200/80',
      icon: Clock,
      label: 'Pending',
    },
    processing: {
      bg: 'bg-sky-50',
      text: 'text-sky-700',
      border: 'border-sky-200/80',
      icon: Package,
      label: 'Processing',
    },
    shipped: {
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      border: 'border-indigo-200/80',
      icon: Truck,
      label: 'Shipped',
    },
    delivered: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200/80',
      icon: CheckCircle2,
      label: 'Delivered',
    },
    cancelled: {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-200/80',
      icon: XCircle,
      label: 'Cancelled',
    },
  };

  const config = styles[status] ?? styles.pending;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${config.bg} ${config.text} ${config.border}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const styles: Record<PaymentStatus, string> = {
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-slate-100 text-slate-600 border-slate-200',
    failed: 'bg-rose-50 text-rose-700 border-rose-200',
    refunded: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider border ${
        styles[status] ?? styles.pending
      }`}
    >
      {status}
    </span>
  );
}