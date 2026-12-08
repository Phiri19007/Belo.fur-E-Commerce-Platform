
import { Plus } from 'lucide-react';
import type { Product } from '../types/product';
import { useUserStore } from '../stores/userStore';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

function ProductCard({
  product,
  onAddToCart,
}: ProductCardProps) {
  // Get current authenticated user to check role
  const user = useUserStore((state) => state.user);
  const isAdmin = user?.role === 'admin';

  const hasSale =
    product.sale_price !== null &&
    product.sale_price < product.price;

  const displayPrice = hasSale
    ? product.sale_price!
    : product.price;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col group">

      {/* Image section */}
      <div className="relative w-full aspect-4/3 bg-[#F8FAFC] overflow-hidden">

        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
            No image available
          </div>
        )}

        {/* Product badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {product.is_featured && (
            <span className="bg-[#111827] text-white text-[10px] font-semibold tracking-wide px-3 py-1.5 rounded-full uppercase">
              Featured
            </span>
          )}

          {hasSale && (
            <span className="bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-full uppercase">
              Sale
            </span>
          )}
        </div>

        {/* Out of stock */}
        {product.stock_quantity <= 0 && (
          <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
            <span className="bg-white text-slate-900 text-xs font-semibold px-4 py-2 rounded-full">
              Out of stock
            </span>
          </div>
        )}
      </div>

      {/* Product details section */}
      <div className="p-3.5 flex flex-col flex-1">

        <h3 className="text-product-title line-clamp-2 min-h-10">
          {product.name}
        </h3>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">

          {/* Price */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-price">
              ${Number(displayPrice).toFixed(2)}
            </span>

            {hasSale && (
              <span className="text-price-old line-through">
                ${Number(product.price).toFixed(2)}
              </span>
            )}
          </div>

          {/* Add to cart button: Hidden for admin */}
          {!isAdmin && (
            <button
              type="button"
              disabled={product.stock_quantity <= 0}
              onClick={() => onAddToCart(product)}
              className="bg-[#111827] text-white p-2.5 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={`Add ${product.name} to cart`}
            >
              <Plus className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>
    </div>
  );
}

export default ProductCard;
