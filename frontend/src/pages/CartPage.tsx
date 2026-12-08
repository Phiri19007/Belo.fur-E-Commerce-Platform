
import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  ChevronRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import Toast from '../components/Toast';

import CartTable, {
  type CartItem,
} from '../components/cart/CartTable';

import CartSummarySidebar from '../components/cart/CartSummarySidebar';
import EmptyCart from '../components/cart/EmptyCart';

import { useCartStore } from '../stores/cartStore';
import { useAuthStore } from '../stores/authStore';

const formatPrice = (price: number) =>
  `$${Number(price).toFixed(2)}`;

function CartPage() {
  const navigate = useNavigate();

  // =====================================
  // AUTHENTICATION
  // =====================================

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  // =====================================
  // CART STORE
  // =====================================

  const cart = useCartStore((state) => state.cart);
  const loading = useCartStore((state) => state.loading);
  const error = useCartStore((state) => state.error);

  const fetchCart = useCartStore(
    (state) => state.fetchCart
  );

  const updateCartItem = useCartStore(
    (state) => state.updateCartItem
  );

  const removeCartItem = useCartStore(
    (state) => state.removeCartItem
  );

  const updateGuestCartItem = useCartStore(
    (state) => state.updateGuestItem
  );

  const removeGuestCartItem = useCartStore(
    (state) => state.removeGuestItem
  );

  const clearError = useCartStore(
    (state) => state.clearError
  );

  // =====================================
  // COUPON STATE
  // =====================================

  const [isCouponOpen, setIsCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');

  const [couponMsg, setCouponMsg] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  // =====================================
  // TOAST STATE
  // =====================================

  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // =====================================
  // ITEM LOADING STATES
  // =====================================

  const [updatingItems, setUpdatingItems] = useState<number[]>([]);
  const [removingItems, setRemovingItems] = useState<number[]>([]);

  // =====================================
  // FETCH AUTHENTICATED CART
  // =====================================

  useEffect(() => {
    if (!isAuthenticated) return;

    fetchCart().catch((err) => {
      console.error('Failed to fetch cart:', err);
    });
  }, [isAuthenticated, fetchCart]);

  // Guest cart is initialized centrally in App.tsx.
  // Do not call authenticated API endpoints for guests.

  // =====================================
  // CLEANUP TOAST TIMER
  // =====================================

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // =====================================
  // SHOW TOAST
  // =====================================

  const showToast = (message: string) => {
    setToastMessage(message);
    setIsToastVisible(true);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setIsToastVisible(false);
    }, 2500);
  };

  // =====================================
  // CART ITEMS
  // =====================================

  const cartItems: CartItem[] = (cart?.items ?? []).map((item) => ({
    id: item.product_id,
    name: item.product.name,
    price: Number(item.unit_price),
    unitPriceDisplay: formatPrice(
      item.product.sale_price ?? item.product.price
    ),
    qty: item.quantity,
    image: item.product.image || '',
  }));

  // =====================================
  // UPDATE QUANTITY
  // =====================================

  const handleUpdateQty = async (
    id: number,
    change: number
  ) => {
    const item = cart?.items.find(
      (item) => item.product_id === id
    );

    if (!item) return;

    if (
      updatingItems.includes(id) ||
      removingItems.includes(id)
    ) {
      return;
    }

    const newQuantity = item.quantity + change;

    if (newQuantity < 1) return;

    const availableStock = item.product.stock_quantity;

    if (
      typeof availableStock === 'number' &&
      newQuantity > availableStock
    ) {
      showToast(`Only ${availableStock} items available.`);
      return;
    }

    try {
      setUpdatingItems((prev) => [...prev, id]);

      if (isAuthenticated) {
        // Authenticated user: Laravel API
        await updateCartItem(id, {
          quantity: newQuantity,
        });
      } else {
        // Guest: localStorage
        updateGuestCartItem(id, newQuantity);
      }

      showToast('Cart quantity updated successfully.');
    } catch (err) {
      console.error('Update cart quantity error:', err);
      showToast('Failed to update product quantity.');
    } finally {
      setUpdatingItems((prev) =>
        prev.filter((itemId) => itemId !== id)
      );
    }
  };

  // =====================================
  // REMOVE ITEM
  // =====================================

  const handleRemoveItem = async (id: number) => {
    const item = cart?.items.find(
      (item) => item.product_id === id
    );

    if (!item) return;

    if (
      removingItems.includes(id) ||
      updatingItems.includes(id)
    ) {
      return;
    }

    try {
      setRemovingItems((prev) => [...prev, id]);

      if (isAuthenticated) {
        // Authenticated user: Laravel API
        await removeCartItem(id);
      } else {
        // Guest: localStorage
        removeGuestCartItem(id);
      }

      showToast(`Removed ${item.product.name} from cart.`);
    } catch (err) {
      console.error('Remove cart item error:', err);
      showToast('Failed to remove product from cart.');
    } finally {
      setRemovingItems((prev) =>
        prev.filter((itemId) => itemId !== id)
      );
    }
  };

  // =====================================
  // APPLY COUPON
  // =====================================

  const handleApplyCoupon = (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!couponCode.trim()) {
      setCouponMsg({
        text: 'Please enter a coupon code.',
        isError: true,
      });

      return;
    }

    setCouponMsg({
      text: 'Coupon validation is not available yet.',
      isError: true,
    });
  };

  // =====================================
  // CART TOTALS
  // =====================================

  const totalItemsCount = Number(cart?.total_items ?? 0);

  const rawSubtotal = Number(cart?.subtotal ?? 0);

  const discountAmount = 0;

  const grandTotal = Math.max(
    0,
    rawSubtotal - discountAmount
  );

  // =====================================
  // CHECKOUT
  // =====================================

  const handleCheckout = () => {
    if (!cart?.items || cart.items.length === 0) {
      showToast('Your cart is empty.');
      return;
    }

    if (
      updatingItems.length > 0 ||
      removingItems.length > 0
    ) {
      showToast('Please wait for cart updates to finish.');
      return;
    }

    // Guests must sign in before checkout.
    if (!isAuthenticated) {
      showToast('Please sign in to continue to checkout.');

      navigate('/login', {
        state: { from: '/checkout' },
      });

      return;
    }

    // Authenticated checkout
    if (!cart.id) {
      showToast('Your cart is unavailable.');
      return;
    }

    navigate(`/checkout?cart_id=${cart.id}`);
  };

  // =====================================
  // INITIAL LOADING
  // =====================================

  if (loading && !cart) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-slate-700" />

          <p className="text-sm text-slate-500">
            Loading your cart...
          </p>
        </main>

        <Footer onShowToast={showToast} />
      </div>
    );
  }

  // =====================================
  // ERROR STATE
  // =====================================

  if (error && !cart) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-20 text-center">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-4" />

          <h1 className="text-xl font-bold text-slate-900 mb-2">
            Unable to load your cart
          </h1>

          <p className="text-sm text-slate-500 mb-6">
            {error}
          </p>

          <button
            type="button"
            onClick={() => {
              clearError();

              if (isAuthenticated) {
                fetchCart().catch(() => {});
              }
            }}
            className="px-6 py-3 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800"
          >
            Try Again
          </button>
        </main>

        <Footer onShowToast={showToast} />
      </div>
    );
  }

  // =====================================
  // MAIN PAGE
  // =====================================

  return (
    <div className="bg-white text-slate-800 font-sans antialiased min-h-screen flex flex-col justify-between">

      <Toast
        message={toastMessage}
        visible={isToastVisible}
      />

      <div>
        <Header />

        {/* BREADCRUMB */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <nav className="text-xs text-slate-400 flex items-center space-x-2 font-medium">

            <Link
              to="/"
              className="hover:text-slate-700 transition-colors"
            >
              Home
            </Link>

            <ChevronRight className="w-3 h-3 text-slate-300" />

            <span className="text-slate-800 font-semibold">
              Shopping Cart
            </span>

          </nav>
        </div>

        {/* MAIN CONTENT */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-2">

          {/* CART HEADING */}
          <div className="flex items-center justify-between mb-8">

            <h1 className="text-xl md:text-2xl font-bold text-slate-900">
              Your Cart ({totalItemsCount} items)
            </h1>

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating...
              </div>
            )}

          </div>

          {/* BACKGROUND ERRORS */}
          {error && cart && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-sm">
              {error}
            </div>
          )}

          {/* EMPTY CART */}
          {cartItems.length === 0 ? (
            <EmptyCart />
          ) : (

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

              {/* CART ITEMS */}
              <div className="lg:col-span-8">

                <CartTable
                  items={cartItems}
                  onUpdateQty={handleUpdateQty}
                  onRemoveItem={handleRemoveItem}
                  updatingItems={updatingItems}
                  removingItems={removingItems}
                />

              </div>

              {/* CART SUMMARY */}
              <div className="lg:col-span-4">

                <CartSummarySidebar
                  rawSubtotal={rawSubtotal}
                  discountAmount={discountAmount}
                  grandTotal={grandTotal}
                  isCouponOpen={isCouponOpen}
                  onToggleCoupon={() =>
                    setIsCouponOpen((prev) => !prev)
                  }
                  couponCode={couponCode}
                  onCouponChange={setCouponCode}
                  onApplyCoupon={handleApplyCoupon}
                  couponMsg={couponMsg}
                  onCheckout={handleCheckout}
                />

              </div>

            </div>
          )}

        </main>
      </div>

      <Footer onShowToast={showToast} />

    </div>
  );
}

export default CartPage;
