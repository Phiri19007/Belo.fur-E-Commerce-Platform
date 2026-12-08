
import { useEffect } from 'react';
import { Plus, Package, Loader2 } from 'lucide-react';

import { useProductStore } from "../../stores/productStore";

function InventoryOverview() {
  const products = useProductStore((state) => state.products);
  const loading = useProductStore((state) => state.loading);
  const error = useProductStore((state) => state.error);
  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const updateProduct = useProductStore((state) => state.updateProduct);

  useEffect(() => {
    fetchProducts({ per_page: 50, sort: 'latest' });
  }, [fetchProducts]);

  // Only show featured products (maximum 5)
  const featuredProducts = products
    .filter((product) => product.is_featured === true)
    .slice(0, 5);

  // Quick restock: increase stock by 5
  const handleRestock = async (
    productId: number,
    currentStock: number
  ) => {
    try {
      await updateProduct(productId, {
        stock_quantity: currentStock + 5,
      });
    } catch (error) {
      console.error('Failed to restock product:', error);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Collection Stock
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Featured pieces & availability
          </p>
        </div>
      </div>

      {/* Loading */}
      {loading && products.length === 0 && (
        <div className="flex items-center justify-center py-8 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          <span className="text-xs">Loading inventory...</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-rose-500">{error}</p>
      )}

      {/* Empty state */}
      {!loading && !error && featuredProducts.length === 0 && (
        <div className="text-center py-8">
          <Package className="w-8 h-8 mx-auto text-slate-300 mb-2" />
          <p className="text-xs text-slate-400">
            No featured products available.
          </p>
        </div>
      )}

      {/* Featured products */}
      <div className="space-y-3">
        {featuredProducts.map((item) => {
          const isLowStock = item.stock_quantity <= 5;

          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50"
            >
              {/* Product information */}
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={
                    item.image ||
                    'https://placehold.co/100x100?text=Product'
                  }
                  alt={item.name}
                  className="w-12 h-12 rounded-xl object-cover bg-white border border-slate-200/70 shrink-0"
                />

                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {item.name}
                  </p>

                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {item.category?.name || 'Uncategorized'} ·{' '}
                    <span className="text-slate-700 font-semibold">
                      ${Number(item.price).toFixed(2)}
                    </span>
                  </p>
                </div>
              </div>

              {/* Stock and restock */}
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`text-[11px] font-semibold px-2 py-1 rounded-lg ${
                    isLowStock
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-white border border-slate-200 text-slate-700'
                  }`}
                >
                  {item.stock_quantity} left
                </span>

                <button
                  type="button"
                  onClick={() =>
                    handleRestock(item.id, item.stock_quantity)
                  }
                  disabled={loading}
                  className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:border-slate-950 hover:text-slate-950 transition-colors disabled:opacity-50"
                  title="Quick restock +5"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default InventoryOverview;
