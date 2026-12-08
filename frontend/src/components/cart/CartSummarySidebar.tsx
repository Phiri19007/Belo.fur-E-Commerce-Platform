import { type FormEvent } from 'react';
import { Link } from 'react-router-dom';

interface CartSummarySidebarProps {
  rawSubtotal: number;
  discountAmount: number;
  grandTotal: number;
  isCouponOpen: boolean;
  onToggleCoupon: () => void;
  couponCode: string;
  onCouponChange: (code: string) => void;
  onApplyCoupon: (e: FormEvent<HTMLFormElement>) => void; // Updated type
  couponMsg: { text: string; isError: boolean } | null;
  onCheckout: () => void;
}

function CartSummarySidebar({
  rawSubtotal,
  discountAmount,
  grandTotal,
  isCouponOpen,
  onToggleCoupon,
  couponCode,
  onCouponChange,
  onApplyCoupon,
  couponMsg,
  onCheckout,
}: CartSummarySidebarProps) {
  return (
    <div className="bg-white border-l border-slate-100 lg:pl-10 pt-2 lg:pt-0">
      <h2 className="text-lg font-bold text-slate-900 mb-6">Cart Summary</h2>

      <div className="space-y-4 text-xs">
        {/* Sub Total */}
        <div className="flex justify-between items-center text-slate-500 font-medium">
          <span>Sub Total</span>
          <span className="font-semibold text-slate-900">
            ${rawSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>

        {/* Coupon Code Toggle */}
        <div className="border-t border-b border-slate-100 py-3">
          <button
            type="button"
            onClick={onToggleCoupon}
            className="w-full flex justify-between items-center text-slate-500 font-medium hover:text-slate-900 transition-colors focus:outline-none"
          >
            <span>Coupon Code</span>
            <span className="text-slate-700 text-sm font-semibold">{isCouponOpen ? '-' : '+'}</span>
          </button>

          {isCouponOpen && (
            <form onSubmit={onApplyCoupon} className="mt-3 pt-2">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => onCouponChange(e.target.value)}
                  placeholder="Enter coupon"
                  className="w-full border border-slate-200 rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none uppercase"
                />
                <button
                  type="submit"
                  className="bg-slate-900 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-slate-800 shrink-0"
                >
                  Apply
                </button>
              </div>
              {couponMsg && (
                <p className={`text-[11px] mt-1.5 font-medium ${couponMsg.isError ? 'text-rose-500' : 'text-emerald-600'}`}>
                  {couponMsg.text}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Shipping */}
        <div className="flex justify-between items-center text-slate-500 font-medium">
          <span>Shipping</span>
          <span className="font-semibold text-slate-900">Free</span>
        </div>

        {/* Discount Row */}
        <div className="flex justify-between items-center text-emerald-600 font-medium">
          <span>Discount Code</span>
          <span className="font-semibold">-${discountAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>

        {/* Grand Total */}
        <div className="pt-4 flex justify-between items-center text-base font-bold text-slate-900">
          <span>Grand Total</span>
          <span>${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>

        {/* Checkout Actions */}
        <div className="pt-6 space-y-3">
          <button
            type="button"
            onClick={onCheckout}
            className="w-full bg-slate-950 text-white py-3.5 rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors text-center block tracking-wide"
          >
            Proceed to checkout
          </button>
          <Link
            to="/"
            className="w-full border border-slate-900 text-slate-900 py-3.5 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors text-center block"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CartSummarySidebar;