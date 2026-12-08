import { useEffect, useState, useCallback, useRef } from 'react';

import {
  CheckCircle2,
  Clock,
  Truck,
  MoreHorizontal,
  RefreshCw,
  XCircle,
  AlertCircle,
} from 'lucide-react';

import Toast from '../Toast';
import { orderService } from '../../services/order';
import { canCancelOrder } from '../utils/orderFormatters';

import type {
  Order,
  OrderStatus,
  PaginatedResponse,
} from '../../types/order.types';

type FilterStatus = 'all' | OrderStatus;

function RecentOrdersTable() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('all');

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const [error, setError] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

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

  // FETCH ADMIN ORDERS
  const fetchOrders = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError('');

      const response: PaginatedResponse<Order> =
        await orderService.getAdminOrders(page);

      if (!response || !Array.isArray(response.data) || !response.meta) {
        throw new Error('Invalid response received from server.');
      }

      setOrders(response.data);
      setCurrentPage(response.meta.current_page);
      setLastPage(response.meta.last_page);
      setTotalOrders(response.meta.total);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string }; status?: number };
        message?: string;
      };
      console.error('Failed to fetch orders:', err);
      console.error('API response:', apiErr.response?.data);
      console.error('HTTP status:', apiErr.response?.status);

      setError(
        apiErr.response?.data?.message ||
          apiErr.message ||
          'Unable to load orders. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // FETCH WHEN PAGE CHANGES
  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage, fetchOrders]);

  // NEXT AVAILABLE STATUS
  const getNextStatus = (status: OrderStatus): OrderStatus | null => {
    switch (status) {
      case 'pending':
        return 'processing';

      case 'processing':
        return 'shipped';

      case 'shipped':
        return 'delivered';

      default:
        return null;
    }
  };

  // UPDATE ORDER STATUS
  const handleUpdateStatus = async (order: Order, newStatus: OrderStatus) => {
    if (updatingId === order.id || cancellingId === order.id) return;

    try {
      setUpdatingId(order.id);
      setError('');

      const updatedOrder = await orderService.updateStatus(order.id, newStatus);

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.id === updatedOrder.id ? { ...item, ...updatedOrder } : item
        )
      );

      showToast(
        `Order ${order.order_number} marked as ${
          newStatus.charAt(0).toUpperCase() + newStatus.slice(1)
        }.`
      );
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      console.error('Failed to update order:', err);
      console.error('API response:', apiErr.response?.data);

      const firstValidation = apiErr.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : undefined;
      const message =
        firstValidation ||
        apiErr.response?.data?.message ||
        'Failed to update order status. Please try again.';

      setError(message);
      showToast(message);
    } finally {
      setUpdatingId(null);
    }
  };

  // ADMIN CANCEL ORDER
  const handleCancelOrder = async (order: Order) => {
    if (!canCancelOrder(order.status)) return;
    if (cancellingId === order.id || updatingId === order.id) return;

    const confirmed = window.confirm(
      `Cancel order ${order.order_number} for ${order.customer_name}?`
    );
    if (!confirmed) return;

    try {
      setCancellingId(order.id);
      setError('');

      const cancelledOrder = await orderService.adminCancelOrder(order.id);

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.id === cancelledOrder.id
            ? { ...item, ...cancelledOrder, status: 'cancelled' }
            : item
        )
      );

      showToast(`Order ${order.order_number} has been cancelled.`);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      console.error('Failed to cancel order:', err);
      console.error('API response:', apiErr.response?.data);

      const firstValidation = apiErr.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : undefined;
      const message =
        firstValidation ||
        apiErr.response?.data?.message ||
        'Failed to cancel order. Please try again.';

      setError(message);
      showToast(message);
    } finally {
      setCancellingId(null);
    }
  };

  // STATUS BADGES
  const getStatusBadge = (status: OrderStatus) => {
    const styles: Record<OrderStatus, string> = {
      delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      shipped: 'bg-slate-100 text-slate-700 border-slate-200',
      processing: 'bg-amber-50 text-amber-700 border-amber-200',
      pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      cancelled: 'bg-red-50 text-red-700 border-red-200',
    };

    const icons = {
      delivered: CheckCircle2,
      shipped: Truck,
      processing: Clock,
      pending: Clock,
      cancelled: XCircle,
    };

    const Icon = icons[status];

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] sm:text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
      >
        <Icon className="w-3 h-3 shrink-0" />
        <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
      </span>
    );
  };

  // FORMAT CURRENCY
  const formatCurrency = (amount: number | string) => {
    return `$${Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // FORMAT DATE
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return '—';
    }

    return parsedDate.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  };

  // FILTER ORDERS
  const filteredOrders =
    filter === 'all'
      ? orders
      : orders.filter((order) => order.status === filter);

  // FILTER TABS
  const filterTabs: {
    label: string;
    value: FilterStatus;
  }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Processing', value: 'processing' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Delivered', value: 'delivered' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  return (
    <div className="w-full min-w-0 bg-white border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden">
      <Toast message={toastMessage} visible={isToastVisible} />

      {/* HEADER */}
      <div className="p-3 sm:p-4 lg:p-5 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Recent Orders
            </h2>

            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
              Monitor customer purchases and fulfillment stages
            </p>
          </div>

          {/* REFRESH */}
          <button
            type="button"
            onClick={() => fetchOrders(currentPage)}
            disabled={loading}
            title="Refresh orders"
            className="self-start sm:self-auto inline-flex items-center justify-center gap-2 p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                loading ? 'animate-spin' : ''
              }`}
            />

            <span className="text-[10px] sm:text-xs font-semibold sm:hidden">
              Refresh
            </span>
          </button>
        </div>

        {/* FILTERS */}
        <div className="flex items-center gap-1.5 mt-4 overflow-x-auto pb-1 scrollbar-thin">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`shrink-0 px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all ${
                filter === tab.value
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mx-3 sm:mx-5 mt-4 p-3 rounded-lg bg-red-50 border border-red-100 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />

          <div className="flex-1 min-w-0">
            <p className="text-xs text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => fetchOrders(currentPage)}
              className="text-[11px] font-semibold text-red-700 underline mt-1"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center">
          <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />

          <p className="text-xs text-slate-400 mt-3">Loading orders...</p>
        </div>
      ) : (
        <>
          {/* TABLE */}
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-190 text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[9px] sm:text-[10px] lg:text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/70">
                  <th className="py-3 px-3 sm:px-4 lg:px-5">Order ID</th>
                  <th className="py-3 px-3 sm:px-4 lg:px-5">Customer</th>
                  <th className="py-3 px-3 sm:px-4 lg:px-5">Product</th>
                  <th className="py-3 px-3 sm:px-4 lg:px-5">Date</th>
                  <th className="py-3 px-3 sm:px-4 lg:px-5">Amount</th>
                  <th className="py-3 px-3 sm:px-4 lg:px-5">Status</th>
                  <th className="py-3 px-3 sm:px-4 lg:px-5 text-right">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-[10px] sm:text-xs">
                {filteredOrders.map((order) => {
                  const nextStatus = getNextStatus(order.status);
                  const isCancellable = canCancelOrder(order.status);
                  const isRowUpdating = updatingId === order.id;
                  const isRowCancelling = cancellingId === order.id;
                  const isRowBusy = isRowUpdating || isRowCancelling;

                  const productNames = order.items
                    ?.map((item) => item.product_name)
                    .join(', ');

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* ORDER ID */}
                      <td className="py-3 sm:py-4 px-3 sm:px-4 lg:px-5 font-bold text-slate-900 whitespace-nowrap">
                        {order.order_number}
                      </td>

                      {/* CUSTOMER */}
                      <td className="py-3 sm:py-4 px-3 sm:px-4 lg:px-5 min-w-37.5">
                        <p className="font-semibold text-slate-800">
                          {order.customer_name}
                        </p>

                        <p className="text-[9px] sm:text-[10px] text-slate-400 mt-0.5">
                          {order.customer_email}
                        </p>
                      </td>

                      {/* PRODUCT */}
                      <td className="py-3 sm:py-4 px-3 sm:px-4 lg:px-5 text-slate-700 font-medium max-w-45">
                        <span className="line-clamp-2">
                          {productNames || 'No items'}
                        </span>
                      </td>

                      {/* DATE */}
                      <td className="py-3 sm:py-4 px-3 sm:px-4 lg:px-5 text-slate-500 whitespace-nowrap">
                        {formatDate(order.created_at)}
                      </td>

                      {/* AMOUNT */}
                      <td className="py-3 sm:py-4 px-3 sm:px-4 lg:px-5 font-bold text-slate-900 whitespace-nowrap">
                        {formatCurrency(order.total)}
                      </td>

                      {/* STATUS */}
                      <td className="py-3 sm:py-4 px-3 sm:px-4 lg:px-5">
                        {getStatusBadge(order.status)}
                      </td>

                      {/* ACTION */}
                      <td className="py-3 sm:py-4 px-3 sm:px-4 lg:px-5 text-right whitespace-nowrap">
                        {nextStatus || isCancellable ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {nextStatus && (
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() =>
                                  handleUpdateStatus(order, nextStatus)
                                }
                                className="px-2 sm:px-3 py-1.5 rounded-lg border border-slate-200 text-[9px] sm:text-[10px] lg:text-[11px] font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950 transition-colors disabled:opacity-50"
                              >
                                {isRowUpdating
                                  ? 'Updating...'
                                  : `Mark ${
                                      nextStatus.charAt(0).toUpperCase() +
                                      nextStatus.slice(1)
                                    }`}
                              </button>
                            )}

                            {isCancellable && (
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() => handleCancelOrder(order)}
                                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50/60 text-[9px] sm:text-[10px] lg:text-[11px] font-semibold text-red-700 hover:bg-red-100 hover:border-red-300 transition-colors disabled:opacity-50"
                              >
                                <XCircle className="w-3 h-3 shrink-0" />
                                <span>
                                  {isRowCancelling ? 'Cancelling...' : 'Cancel'}
                                </span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center justify-center p-1.5 text-slate-400">
                            <MoreHorizontal className="w-4 h-4" />
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {/* EMPTY STATE */}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <div className="flex flex-col items-center">
                        <AlertCircle className="w-6 h-6 text-slate-300 mb-2" />

                        <p className="text-xs text-slate-400">
                          No orders found.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 lg:p-5 border-t border-slate-100">
            <p className="text-[10px] sm:text-xs text-slate-500">
              Showing {orders.length} of {totalOrders} orders
            </p>

            <div className="flex items-center justify-between sm:justify-end gap-2">
              <button
                type="button"
                disabled={currentPage <= 1 || loading}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="px-2.5 sm:px-3 py-2 text-[10px] sm:text-xs border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <span className="text-[10px] sm:text-xs text-slate-500 whitespace-nowrap">
                Page {currentPage} of {lastPage}
              </span>

              <button
                type="button"
                disabled={currentPage >= lastPage || loading}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="px-2.5 sm:px-3 py-2 text-[10px] sm:text-xs border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default RecentOrdersTable;
