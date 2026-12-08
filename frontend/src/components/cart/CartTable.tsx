
import { Trash2, Minus, Plus, Loader2 } from 'lucide-react';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  unitPriceDisplay: string;
  qty: number;
  image: string;
}

interface CartTableProps {
  items: CartItem[];
  onUpdateQty: (id: number, change: number) => void;
  onRemoveItem: (id: number) => void;
  updatingItems?: number[];
  removingItems?: number[];
}

function CartTable({
  items,
  onUpdateQty,
  onRemoveItem,
  updatingItems = [],
  removingItems = [],
}: CartTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-150">

        <thead>
          <tr className="border-b border-slate-200/80 text-xs text-slate-800 font-medium pb-4">
            <th className="pb-4 font-semibold w-2/5">Product</th>
            <th className="pb-4 font-semibold text-center w-1/5">Unit Price</th>
            <th className="pb-4 font-semibold text-center w-1/5">Quantity</th>
            <th className="pb-4 font-semibold text-right w-1/5">Subtotal</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-sm">

          {items.map((item) => {
            const lineSubtotal = item.price * item.qty;

            const isUpdating = updatingItems.includes(item.id);
            const isRemoving = removingItems.includes(item.id);
            const disabled = isUpdating || isRemoving;

            return (
              <tr key={item.id} className="cart-row">

                {/* Product */}
                <td className="py-6 pr-4">
                  <div className="flex items-center space-x-4">

                    <div className="w-20 h-20 bg-[#F4F4F5] rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">
                          No image
                        </span>
                      )}
                    </div>

                    <span className="font-bold text-slate-900 text-sm md:text-base">
                      {item.name}
                    </span>

                  </div>
                </td>

                {/* Unit Price */}
                <td className="py-6 text-center text-slate-700 font-medium">
                  {item.unitPriceDisplay}
                </td>

                {/* Quantity */}
                <td className="py-6 text-center">
                  <div className="inline-flex items-center space-x-2">

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      disabled={disabled}
                      className="text-slate-400 hover:text-rose-600 transition-colors p-1 disabled:opacity-40"
                      title="Remove item"
                    >
                      {isRemoving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>

                    {/* Quantity Controls */}
                    <div className="flex items-center border border-slate-200 rounded-lg px-2 py-1.5 space-x-3 bg-white">

                      {/* Decrease */}
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        disabled={item.qty <= 1 || disabled}
                        className="text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      {/* Quantity Display */}
                      <span className="w-5 text-center text-xs font-semibold text-slate-800">
                        {isUpdating ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" />
                        ) : (
                          item.qty
                        )}
                      </span>

                      {/* Increase */}
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        disabled={disabled}
                        className="text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>

                    </div>
                  </div>
                </td>

                {/* Subtotal */}
                <td className="py-6 text-right font-bold text-slate-900">
                  ${lineSubtotal.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>

              </tr>
            );
          })}

        </tbody>
      </table>
    </div>
  );
}

export default CartTable;
