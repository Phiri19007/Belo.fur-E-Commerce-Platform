import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ArrowUpRight,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';

import { useOrderStore } from '../stores/order';
import type { Order, OrderStatus } from '../types/order.types';
import { canCancelOrder } from '../components/utils/orderFormatters';
import { OrderFilters } from '../components/orders/OrderFilters';
import { OrderCard } from '../components/orders/OrderCard';
import { OrderDetailsDrawer } from '../components/orders/OrderDetailsDrawer';
import { OrderPagination } from '../components/orders/OrderPagination';

import Header from '../components/Header';
import Footer from '../components/Footer';
import Toast from '../components/Toast';

export default function OrderHistoryPage() {
  const {
    orders,
    selectedOrder,
    pagination,
    isLoadingOrders,
    isLoadingOrder,
    isCancellingOrder,
    error,
    fetchOrders,
    fetchOrder,
    cancelOrder,
    clearSelectedOrder,
    clearError,
  } = useOrderStore();

  // Filter & Pagination State
  const [activeStatus, setActiveStatus] = useState<'all' | OrderStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(
    null
  );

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

  useEffect(() => {
    fetchOrders(currentPage).catch(() => {
      showToast('Unable to load order history.');
    });
  }, [currentPage, fetchOrders, showToast]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        activeStatus === 'all' || order.status === activeStatus;

      const query = searchTerm.trim().toLowerCase();
      if (!query) return matchesStatus;

      const matchesOrderNumber = order.order_number
        .toLowerCase()
        .includes(query);
      const matchesProduct = order.items?.some((item) =>
        item.product_name.toLowerCase().includes(query)
      );

      return matchesStatus && (matchesOrderNumber || matchesProduct);
    });
  }, [orders, activeStatus, searchTerm]);

  const handleViewDetails = async (order: Order) => {
    try {
      await fetchOrder(order.id);
    } catch {
      showToast(`Could not load details for #${order.order_number}.`);
    }
  };

  const handleCancelOrder = async (order: Order) => {
    if (!canCancelOrder(order.status) || isCancellingOrder) return;

    try {
      setCancellingOrderId(order.id);
      await cancelOrder(order.id);
      showToast(`Order #${order.order_number} has been cancelled.`);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        `Failed to cancel order #${order.order_number}.`;
      showToast(message);
    } finally {
      setCancellingOrderId(null);
    }
  };

  return (
    <div className="bg-white text-slate-800 font-sans antialiased min-h-screen flex flex-col justify-between">
      <Toast message={toastMessage} visible={isToastVisible} />

      <div>
        <Header />

        {/* BREADCRUMB */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-slate-400 flex items-center space-x-2 font-medium"
          >
            <Link to="/" className="hover:text-slate-700 transition-colors">
              Home
            </Link>

            <ChevronRight className="w-3 h-3 text-slate-300" />

            <Link
              to="/account"
              className="hover:text-slate-700 transition-colors"
            >
              Account
            </Link>

            <ChevronRight className="w-3 h-3 text-slate-300" />

            <span className="text-slate-800 font-semibold">Order History</span>
          </nav>
        </div>

        {/* MAIN CONTENT */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-2">
          {/* PAGE HEADING */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-7 border-b border-slate-200/80">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Customer Account
              </p>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 mt-1">
                Order History
              </h1>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              <span>Continue Shopping</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* FILTERS */}
          <OrderFilters
            activeStatus={activeStatus}
            onStatusChange={setActiveStatus}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />

          {/* ERROR BANNER */}
          {error && (
            <div className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-rose-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearError();
                  fetchOrders(currentPage).catch(() => {});
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {/* LIST / LOADING / EMPTY */}
          <div className="mt-6">
            {isLoadingOrders ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="bg-white border border-slate-200/80 rounded-2xl p-6 animate-pulse"
                  >
                    <div className="flex flex-wrap justify-between gap-4 pb-4 border-b border-slate-100">
                      <div className="space-y-2">
                        <div className="h-4 w-36 bg-slate-200 rounded" />
                        <div className="h-3 w-24 bg-slate-100 rounded" />
                      </div>
                      <div className="h-6 w-24 bg-slate-100 rounded-full" />
                    </div>
                    <div className="pt-4 flex justify-between items-center">
                      <div className="h-4 w-48 bg-slate-100 rounded" />
                      <div className="h-9 w-28 bg-slate-200 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <h2 className="text-base font-semibold text-slate-900">
                  {orders.length === 0
                    ? 'No orders placed yet'
                    : 'No matching orders found'}
                </h2>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1.5 leading-relaxed">
                  {orders.length === 0
                    ? 'Once you place an order from the Belo.fur collection, you can track its delivery status and view receipts here.'
                    : 'Try adjusting your status filter or search query to find a specific order.'}
                </p>
                {orders.length === 0 ? (
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Explore Collection
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStatus('all');
                      setSearchTerm('');
                    }}
                    className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onViewDetails={handleViewDetails}
                    onCancelOrder={handleCancelOrder}
                    isCancelling={
                      isCancellingOrder && cancellingOrderId === order.id
                    }
                  />
                ))}
              </div>
            )}

            {pagination && (
              <OrderPagination
                pagination={pagination}
                disabled={isLoadingOrders}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        </main>
      </div>

      <Footer onShowToast={showToast} />

      <OrderDetailsDrawer
        order={selectedOrder}
        isLoading={isLoadingOrder}
        isCancelling={
          Boolean(selectedOrder) &&
          isCancellingOrder &&
          cancellingOrderId === selectedOrder!.id
        }
        onCancelOrder={handleCancelOrder}
        onClose={clearSelectedOrder}
      />
    </div>
  );
}