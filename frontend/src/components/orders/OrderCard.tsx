import { ChevronRight, XCircle } from 'lucide-react';
import type { Order } from '../../types/order.types';
import {
  canCancelOrder,
  formatCurrency,
  formatOrderDate,
} from '../utils/orderFormatters';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadge';

interface OrderCardProps {
  order: Order;
  onViewDetails: (order: Order) => void;
  onCancelOrder?: (order: Order) => void;
  isCancelling?: boolean;
}

export function OrderCard({
  order,
  onViewDetails,
  onCancelOrder,
  isCancelling = false,
}: OrderCardProps) {
  const totalUnits =
    order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0;

  const itemsSummary =
    order.items && order.items.length > 0
      ? order.items
          .slice(0, 2)
          .map((item) => `${item.product_name} ×${item.quantity}`)
          .join(', ') +
        (order.items.length > 2 ? ` +${order.items.length - 2} more` : '')
      : 'Order items';

  const isCancellable =
    canCancelOrder(order.status) && Boolean(onCancelOrder);

  return (
    <article className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 hover:border-slate-300 transition-all shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-sm font-bold text-slate-950 tracking-tight">
            #{order.order_number}
          </span>
          <span className="text-xs text-slate-400">
            Placed on {formatOrderDate(order.created_at)}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <PaymentStatusBadge status={order.payment_status} />
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-medium text-slate-800 truncate">
            {itemsSummary}
          </p>
          <p className="text-[11px] text-slate-500">
            {totalUnits} {totalUnits === 1 ? 'item' : 'items'} • Delivering to{' '}
            {order.shipping_city}, {order.shipping_country}
          </p>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
          <div className="text-left md:text-right mr-2">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Total
            </span>
            <span className="text-sm font-bold text-slate-950">
              {formatCurrency(order.total)}
            </span>
          </div>

          {isCancellable && (
            <button
              type="button"
              disabled={isCancelling}
              onClick={() => onCancelOrder?.(order)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 disabled:opacity-50 transition-colors shrink-0"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{isCancelling ? 'Cancelling...' : 'Cancel'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onViewDetails(order)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shrink-0"
          >
            <span>View Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}