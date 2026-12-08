import { useState, useRef, useEffect, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Check, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import Toast from '../components/Toast';

import CheckoutStepper, { type CheckoutStep } from '../components/checkout/CheckoutStepper';
import ShippingAddressSection, { type ShippingFormData } from '../components/checkout/ShippingAddressSection';
import PaymentMethodSection, { type PaymentMethodType } from '../components/checkout/PaymentMethodSection';
import OrderSummarySidebar, { type CheckoutItem } from '../components/checkout/OrderSummarySidebar';

import { useCartStore } from '../stores/cartStore';
import { useUserStore } from '../stores/userStore';
import { useOrderStore } from '../stores/order';
import type { Order, CheckoutData } from '../types/order.types';

const formatMWK = (price: number) =>
  `MWK ${price.toLocaleString('en-MW', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function CheckoutPage() {
  const navigate = useNavigate();

  const {
    cart,
    loading,
    error,
    fetchCart,
  } = useCartStore();

  const user = useUserStore((state) => state.user);

  const {
    checkout,
    isCheckingOut,
  } = useOrderStore();

  const [currentStep, setCurrentStep] = useState<CheckoutStep>('shipping');
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodType>('card');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const [isEditingAddress, setIsEditingAddress] = useState(true);

  const [shippingAddress, setShippingAddress] = useState<ShippingFormData>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    location: '',
    address2: '',
    city: '',
    state: '',
    zip: '',
    country: 'Malawi',
  });

  const [shippingErrors, setShippingErrors] = useState<Partial<Record<keyof ShippingFormData, string>>>({});
  const [deliverySelected, setDeliverySelected] = useState(true);

  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch cart from API
  useEffect(() => {
    if (!cart) {
      fetchCart().catch(() => {
        showToast('Failed to fetch checkout cart');
      });
    }
  }, [cart, fetchCart]);

  // Update address when user data becomes available
  useEffect(() => {
    if (user) {
      setShippingAddress((prev) => ({
        ...prev,
        name: prev.name || user.name,
        email: prev.email || user.email,
      }));
    }
  }, [user]);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    setIsToastVisible(true);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setIsToastVisible(false);
    }, 3000);
  };

  const handleAddressFieldChange = (field: string, value: string) => {
    setShippingAddress((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (shippingErrors[field as keyof ShippingFormData]) {
      setShippingErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateShipping = (): boolean => {
    const errors: Partial<Record<keyof ShippingFormData, string>> = {};

    if (!shippingAddress.name.trim()) errors.name = 'Full name is required';
    if (!shippingAddress.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(shippingAddress.email)) {
      errors.email = 'Invalid email format';
    }
    if (!shippingAddress.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^[\d\s+\-()]{7,15}$/.test(shippingAddress.phone.trim())) {
      errors.phone = 'Invalid phone number format';
    }
    if (!shippingAddress.location.trim()) errors.location = 'Street / Area address is required';
    if (!shippingAddress.city.trim()) errors.city = 'City is required';
    if (!shippingAddress.country.trim()) errors.country = 'Country is required';

    setShippingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleToggleEditAddress = () => {
    if (isEditingAddress) {
      if (validateShipping()) {
        setIsEditingAddress(false);
        setCurrentStep('delivery');
        showToast('Shipping information saved');
      } else {
        showToast('Please fix the errors in your shipping address.');
      }
    } else {
      setIsEditingAddress(true);
      setCurrentStep('shipping');
    }
  };

  const handleProceedToPayment = () => {
    if (!deliverySelected) {
      showToast('Please select a delivery option.');
      return;
    }
    setCurrentStep('payment');
  };

  // Convert API cart items into checkout items
  const checkoutItems: CheckoutItem[] = (cart?.items ?? []).map((item) => ({
    id: item.product_id,
    name: item.product.name,
    priceText: formatMWK(item.unit_price * item.quantity),
    qty: item.quantity,
    image: item.product.image || '',
  }));

  const subtotal = Number(cart?.subtotal ?? 0);
  const shippingCost = 0; // Free standard delivery

  const handlePlaceOrder = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isCheckingOut) return;

    if (!cart?.items.length) {
      showToast('Your cart is empty.');
      return;
    }

    if (!validateShipping()) {
      setCurrentStep('shipping');
      setIsEditingAddress(true);
      showToast('Please complete required shipping information.');
      return;
    }

    if (!selectedPayment) {
      showToast('Please select a payment method.');
      return;
    }

    showToast('Processing your order...');

    try {
      const payload: CheckoutData = {
        customer_name: shippingAddress.name.trim(),
        customer_email: shippingAddress.email.trim(),
        customer_phone: shippingAddress.phone.trim(),
        shipping_address: shippingAddress.location.trim(),
        shipping_address_2: shippingAddress.address2 ? shippingAddress.address2.trim() : undefined,
        shipping_city: shippingAddress.city.trim(),
        shipping_state: shippingAddress.state ? shippingAddress.state.trim() : undefined,
        shipping_postal_code: shippingAddress.zip ? shippingAddress.zip.trim() : undefined,
        shipping_country: shippingAddress.country.trim(),
        payment_method: selectedPayment,
        delivery_method: 'standard',
        notes: undefined,
      };

      const orderData = await checkout(payload);

      setPlacedOrder(orderData);
      setIsSuccessModalOpen(true);
      showToast('Order placed successfully!');

      // Refresh cart state from backend (separately handled)
      try {
        await fetchCart();
      } catch (cartErr) {
        console.error('Cart refresh warning after order creation:', cartErr);
      }
    } catch (err: any) {
      console.error('Checkout failed:', err);
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const backendErrors = err.response.data.errors;
        const firstErrorKey = Object.keys(backendErrors)[0];
        const errorMessage = backendErrors[firstErrorKey]?.[0] || 'Validation error.';
        showToast(errorMessage);
        if (firstErrorKey.startsWith('shipping') || firstErrorKey.includes('customer')) {
          setCurrentStep('shipping');
          setIsEditingAddress(true);
        }
      } else {
        const message = err.response?.data?.message || err.message || 'Failed to place order. Please try again.';
        showToast(message);
      }
    }
  };

  const handleCloseModal = () => {
    setIsSuccessModalOpen(false);
    navigate('/account/history');
  };

  // Loading state
  if (loading && !cart) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center flex-col gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-slate-700" />
          <p className="text-sm text-slate-500">Loading checkout...</p>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error && !cart) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center flex-col gap-4">
          <AlertCircle className="w-10 h-10 text-rose-500" />
          <h2 className="text-lg font-bold">Unable to load checkout</h2>
          <p className="text-sm text-slate-500">{error}</p>
          <button
            onClick={() => fetchCart().catch(() => { })}
            className="px-6 py-3 bg-slate-950 text-white rounded-xl text-xs font-bold"
          >
            Try Again
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  // Empty cart
  // Do not show the empty cart page while the success modal is open.
  if ((!cart || cart.items.length === 0) && !isSuccessModalOpen) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 flex items-center justify-center flex-col gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            Your cart is empty
          </h2>

          <Link
            to="/"
            className="px-6 py-3 bg-slate-950 text-white rounded-xl text-xs font-bold"
          >
            Continue Shopping
          </Link>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-white text-slate-800 font-sans antialiased min-h-screen flex flex-col justify-between">
      <Toast message={toastMessage} visible={isToastVisible} />

      {/* Success Modal */}
      {isSuccessModalOpen && placedOrder && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-1">
              Order Confirmed!
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Thank you for shopping with Belo.fur. Your order has been placed successfully.
            </p>

            <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left text-xs space-y-2.5 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Number:</span>
                <span className="font-bold text-slate-900">#{placedOrder.order_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Items Ordered:</span>
                <span className="font-bold text-slate-900">{placedOrder.items.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Status:</span>
                <span className="font-bold uppercase text-emerald-600">{placedOrder.payment_status}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-900">Total Paid:</span>
                <span className="font-bold text-slate-900">{formatMWK(Number(placedOrder.total))}</span>
              </div>
            </div>

            <button
              onClick={handleCloseModal}
              className="w-full bg-slate-950 text-white py-3.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
            >
              <span>View Order History</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div>
        <Header />

        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="text-xs text-slate-400 flex items-center space-x-2 font-medium">
            <Link to="/">Home</Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <Link to="/cart">Shopping Cart</Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-slate-800 font-semibold">Checkout</span>
          </nav>
        </div>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

            {/* Checkout Form & Steps */}
            <div className="lg:col-span-7 space-y-8">
              <CheckoutStepper currentStep={currentStep} />

              {/* Step 1: Shipping Information */}
              <div className={currentStep === 'shipping' ? 'block' : 'opacity-80'}>
                <ShippingAddressSection
                  isEditing={isEditingAddress}
                  onEditAddress={handleToggleEditAddress}
                  formData={shippingAddress}
                  onChange={handleAddressFieldChange}
                  errors={shippingErrors}
                />
                {isEditingAddress && (
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (validateShipping()) {
                          setIsEditingAddress(false);
                          setCurrentStep('delivery');
                          showToast('Shipping address saved. Proceeding to delivery.');
                        } else {
                          showToast('Please correct the validation errors.');
                        }
                      }}
                      className="bg-slate-950 text-white px-6 py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-2"
                    >
                      <span>Continue to Delivery</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Step 2: Delivery Option */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">
                    Delivery Option
                  </h2>
                  {currentStep !== 'shipping' && currentStep !== 'delivery' && (
                    <button
                      type="button"
                      onClick={() => setCurrentStep('delivery')}
                      className="text-xs font-semibold text-slate-600 hover:text-black underline"
                    >
                      Change
                    </button>
                  )}
                </div>

                <div
                  onClick={() => {
                    setDeliverySelected(true);
                  }}
                  className={`border rounded-xl p-5 flex items-center justify-between bg-white cursor-pointer transition-colors ${deliverySelected ? 'border-slate-950 bg-slate-50/50' : 'border-slate-200 hover:border-slate-400'
                    }`}
                >
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">
                      Standard Delivery (Free)
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Delivered within 3-5 business days to your front door.
                    </p>
                  </div>
                  <span className="text-sm font-bold text-emerald-600">
                    Free
                  </span>
                </div>

                {currentStep === 'delivery' && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleProceedToPayment}
                      className="bg-slate-950 text-white px-6 py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-2"
                    >
                      <span>Continue to Payment</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Step 3: Payment Method */}
              <div className="pt-4 border-t border-slate-100">
                <PaymentMethodSection
                  selectedPayment={selectedPayment}
                  onSelectPayment={(method) => {
                    setSelectedPayment(method);
                    setCurrentStep('payment');
                  }}
                  onPlaceOrder={handlePlaceOrder}
                  loading={isCheckingOut}
                />
              </div>

            </div>

            {/* Order Summary Sidebar */}
            <OrderSummarySidebar
              items={checkoutItems}
              subtotal={subtotal}
              shippingCost={shippingCost}
            />

          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

export default CheckoutPage;