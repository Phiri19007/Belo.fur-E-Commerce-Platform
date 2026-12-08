import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, MapPin, CreditCard, FileText, Loader2 } from 'lucide-react';
import type { Order } from '../../types/order.types';
import {
  canCancelOrder,
  formatCurrency,
  formatOrderDate,
} from '../utils/orderFormatters';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadge';

interface OrderDetailsDrawerProps {
  order: Order | null;
  isLoading: boolean;
  isCancelling?: boolean;
  onCancelOrder?: (order: Order) => Promise<void> | void;
  onClose: () => void;
}

export function OrderDetailsDrawer({
  order,
  isLoading,
  isCancelling = false,
  onCancelOrder,
  onClose,
}: OrderDetailsDrawerProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);

  // Reset confirmation prompt whenever the selected order changes
  useEffect(() => {
    setConfirmCancel(false);
  }, [order?.id]);

  useEffect(() => {
    if (!order && !isLoading) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmCancel) {
          setConfirmCancel(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, isLoading, confirmCancel, onClose]);

  if (!order && !isLoading) return null;

  const isCancellable =
    Boolean(order) &&
    canCancelOrder(order!.status) &&
    Boolean(onCancelOrder);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Order Receipt
            </p>
            <h2 className="text-base font-bold text-slate-950 mt-0.5">
              {order ? `#${order.order_number}` : 'Loading order...'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-950 transition-colors"
            aria-label="Close order details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {isLoading && !order ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : (
          order && (
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div>
                  <p className="text-[11px] text-slate-500">Order Date</p>
                  <p className="text-xs font-semibold text-slate-900 mt-0.5">
                    {formatOrderDate(order.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PaymentStatusBadge status={order.payment_status} />
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Items ({order.items?.length ?? 0})
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 flex items-center justify-between gap-4 bg-white"
                    >
                      <div className="min-w-0">
                        {item.product_id ? (
                          <Link
                            to={`/products/${item.product_id}`}
                            onClick={onClose}
                            className="text-xs font-semibold text-slate-900 hover:underline truncate block"
                          >
                            {item.product_name}
                          </Link>
                        ) : (
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {item.product_name}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formatCurrency(item.unit_price)} × {item.quantity}
                        </p>
                      </div>

                      <span className="text-xs font-bold text-slate-900 shrink-0">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200/80 space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(order.subtotal)}
                  </span>
                </div>

                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-medium">
                      -{formatCurrency(order.discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>
                    Shipping
                    {order.delivery_method ? ` (${order.delivery_method})` : ''}
                  </span>
                  <span className="font-medium text-slate-900">
                    {Number(order.shipping_cost) === 0
                      ? 'Free'
                      : formatCurrency(order.shipping_cost)}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-950">
                  <span>Total Paid</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Shipping Address</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 pt-1">
                    {order.customer_name}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {order.shipping_address}
                    {order.shipping_address_2
                      ? `, ${order.shipping_address_2}`
                      : ''}
                    <br />
                    {order.shipping_city}
                    {order.shipping_state ? `, ${order.shipping_state}` : ''}{' '}
                    {order.shipping_postal_code ?? ''}
                    <br />
                    {order.shipping_country}
                  </p>
                  <p className="text-[11px] text-slate-500 pt-1">
                    {order.customer_phone}
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Payment & Contact</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 pt-1 capitalize">
                    {order.payment_method || 'Standard Payment'}
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {order.customer_email}
                  </p>
                  {order.notes && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                        <FileText className="w-3 h-3" />
                        <span>Order Notes</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {order.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        )}

        {/* Footer with Pending/Processing Cancellation */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70">
          {order && isCancellable && confirmCancel ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-rose-700">
                Cancel order #{order.order_number}?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={() => setConfirmCancel(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={async () => {
                    await onCancelOrder?.(order);
                    setConfirmCancel(false);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-50"
                >
                  {isCancelling ? 'Cancelling...' : 'Yes, Cancel'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <Link
                to="/support"
                onClick={onClose}
                className="text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors"
              >
                Need help with this order?
              </Link>

              <div className="flex items-center gap-2">
                {isCancellable && (
                  <button
                    type="button"
                    disabled={isCancelling}
                    onClick={() => setConfirmCancel(true)}
                    className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 disabled:opacity-50 transition-colors"
                  >
                    Cancel Order
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}