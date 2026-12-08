
import { ShoppingBag } from "lucide-react";

export interface CheckoutItem {
  id: number;
  name: string;
  priceText: string;
  qty: number;
  image: string;
}

interface Props {
  items: CheckoutItem[];
  subtotal?: number;
  shippingCost?: number;
}

const formatPrice = (price: number) =>
  `MWK ${price.toLocaleString("en-MW", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function OrderSummarySidebar({
  items,
  subtotal = 0,
  shippingCost = 0,
}: Props) {

  const total = subtotal + shippingCost;

  return (
    <aside className="lg:col-span-5 lg:sticky lg:top-8">

      <div className="border border-slate-200 rounded-2xl p-6 space-y-5">

        <div className="flex items-center justify-between">

          <h2 className="text-base font-bold text-slate-900">
            Order Summary
          </h2>

          <ShoppingBag className="w-5 h-5 text-slate-500" />

        </div>

        <div className="space-y-4 max-h-80 overflow-y-auto">

          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-3"
            >

              <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">

                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                    No image
                  </div>
                )}

              </div>

              <div className="flex-1 min-w-0">

                <h3 className="text-xs font-bold text-slate-900 truncate">
                  {item.name}
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  Quantity: {item.qty}
                </p>

                <p className="text-xs font-semibold mt-1">
                  {item.priceText}
                </p>

              </div>

            </div>
          ))}

        </div>

        <div className="border-t border-slate-200 pt-4 space-y-3">

          <div className="flex justify-between text-sm">
            <span className="text-slate-500">
              Subtotal
            </span>

            <span className="font-semibold">
              {formatPrice(subtotal)}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-500">
              Shipping
            </span>

            <span className="font-semibold">
              {shippingCost === 0
                ? "Free"
                : formatPrice(shippingCost)}
            </span>
          </div>

          <div className="border-t border-slate-200 pt-4 flex justify-between">

            <span className="font-bold text-slate-900">
              Total
            </span>

            <span className="text-lg font-bold text-slate-900">
              {formatPrice(total)}
            </span>

          </div>

        </div>

      </div>

    </aside>
  );
}

export default OrderSummarySidebar;
