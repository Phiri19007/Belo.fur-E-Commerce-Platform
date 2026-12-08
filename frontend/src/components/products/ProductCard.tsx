
import { Link } from 'react-router-dom';
import { Check, Loader2 } from 'lucide-react';

import type { Product } from '../../types/product';
import { useUserStore } from '../../stores/userStore';

interface ProductCardProps {
  product: Product;
  isAdding: boolean;
  onAddToCart: (product: Product) => void;
  formatCurrency: (amount: number) => string;
}

export default function ProductCard({
  product,
  isAdding,
  onAddToCart,
  formatCurrency,
}: ProductCardProps) {

  const user = useUserStore((state) => state.user);

  // Guests and customers can shop, admins cannot
  const canAddToCart = !user || user.role === 'customer';

  const isOutOfStock = product.stock_quantity <= 0;

  const hasDiscount =
    product.sale_price !== null &&
    product.sale_price < product.price;

  return (
    <div className="group relative flex flex-col">

      {/* PRODUCT IMAGE */}
      <div className="relative bg-[#F4F4F5] rounded-xl overflow-hidden aspect-square flex items-center justify-center">

        {/* BADGES */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">

          {isOutOfStock ? (
            <span className="px-2 py-0.5 rounded-md bg-slate-900/90 text-white text-[10px] font-semibold">
              Sold Out
            </span>
          ) : (
            <>
              {hasDiscount && (
                <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-semibold">
                  Sale
                </span>
              )}

              {product.is_quick_ship && (
                <span className="px-2 py-0.5 rounded-md bg-white/95 text-slate-800 text-[10px] font-semibold shadow-xs inline-flex items-center gap-1">
                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                  Quick Ship
                </span>
              )}
            </>
          )}

        </div>

        {/* PRODUCT IMAGE */}
        <div className="w-full h-full block overflow-hidden">
          <img
            src={
              product.image ||
              'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=600'
            }
            alt={product.name}
            loading="lazy"
            className={`object-cover h-full w-full group-hover:scale-105 transition-transform duration-500 ${
              isOutOfStock ? 'opacity-60 grayscale' : ''
            }`}
          />
        </div>

        {/* ADD TO CART - GUESTS AND CUSTOMERS */}
        {canAddToCart && !isOutOfStock && (
          <button
            type="button"
            disabled={isAdding}
            onClick={() => onAddToCart(product)}
            className="absolute bottom-0 inset-x-0 bg-slate-950/90 backdrop-blur-md text-white text-xs font-semibold py-3 text-center transition-all duration-300 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 disabled:opacity-75 flex items-center justify-center gap-2"
          >
            {isAdding ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Adding...
              </>
            ) : (
              'Add to cart'
            )}
          </button>
        )}

      </div>

      {/* PRODUCT INFORMATION */}
      <div className="mt-3 text-xs">

        {/* PRODUCT NAME */}
        <Link
          to={`/products/${product.id}`}
          className="font-semibold text-slate-900 text-sm hover:text-slate-600 transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        {/* PRICE */}
        {hasDiscount && product.sale_price !== null ? (
          <p className="mt-1 font-bold">

            <span className="text-rose-600">
              {formatCurrency(product.sale_price)}
            </span>

            <span className="text-slate-400 line-through text-[11px] ml-1.5">
              {formatCurrency(product.price)}
            </span>

          </p>
        ) : (
          <p className="text-slate-800 font-bold mt-1">
            {formatCurrency(product.price)}
          </p>
        )}

      </div>

    </div>
  );
}
