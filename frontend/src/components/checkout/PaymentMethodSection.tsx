
import {
  CreditCard,
  Smartphone,
  Banknote,
  Check,
  Loader2,
} from "lucide-react";

export type PaymentMethodType =
  | "card"
  | "mobile_money"
  | "cash_on_delivery";

interface Props {
  selectedPayment: PaymentMethodType;

  onSelectPayment: (method: PaymentMethodType) => void;

  onPlaceOrder: (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => void;

  loading?: boolean;
}

const methods = [
  {
    id: "card" as const,
    label: "Credit / Debit Card",
    description: "Pay securely using your bank card.",
    icon: CreditCard,
  },
  {
    id: "mobile_money" as const,
    label: "Mobile Money",
    description: "Pay using supported mobile money services.",
    icon: Smartphone,
  },
  {
    id: "cash_on_delivery" as const,
    label: "Cash on Delivery",
    description: "Pay when your order arrives.",
    icon: Banknote,
  },
];

function PaymentMethodSection({
  selectedPayment,
  onSelectPayment,
  onPlaceOrder,
  loading = false,
}: Props) {

  return (
    <form
      onSubmit={onPlaceOrder}
      className="space-y-5"
    >

      <div>
        <h2 className="text-base font-bold text-slate-900">
          Payment Method
        </h2>

        <p className="text-xs text-slate-500 mt-1">
          Select your preferred payment method.
        </p>
      </div>

      <div className="space-y-3">

        {methods.map((method) => {
          const Icon = method.icon;

          const selected =
            selectedPayment === method.id;

          return (
            <button
              key={method.id}
              type="button"
              disabled={loading}
              onClick={() => onSelectPayment(method.id)}
              className={`
                w-full border rounded-xl p-4 flex items-center
                gap-4 text-left transition-colors
                ${selected
                  ? "border-slate-950 bg-slate-50"
                  : "border-slate-200 hover:border-slate-400"}
              `}
            >

              <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                <Icon className="w-5 h-5 text-slate-700" />
              </div>

              <div className="flex-1">

                <h3 className="text-sm font-bold text-slate-900">
                  {method.label}
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  {method.description}
                </p>

              </div>

              {selected && (
                <Check className="w-5 h-5 text-emerald-600" />
              )}

            </button>
          );
        })}

      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-slate-950 text-white py-4 rounded-xl font-bold text-sm hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >

        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Processing Order...
          </>
        ) : (
          "Place Order"
        )}

      </button>

      <p className="text-center text-xs text-slate-400">
        Your order will be created with pending payment status
        until payment is verified.
      </p>

    </form>
  );
}

export default PaymentMethodSection;
