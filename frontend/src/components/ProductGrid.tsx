import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import ProductCard from './ProductCard';
import { useProductStore } from '../stores/productStore';

import type { Product } from '../types/product';

interface ProductGridProps {
  onAddToCart: (product: Product) => void;
}

function ProductGrid({
  onAddToCart,
}: ProductGridProps) {
  const allProducts = useProductStore(
    (state) => state.products
  );

  const loading = useProductStore(
    (state) => state.loading
  );

  const fetchProducts = useProductStore(
    (state) => state.fetchProducts
  );

  // Fetch products
  useEffect(() => {
    fetchProducts().catch(() => {
      // Error is already handled by the store.
    });
  }, [fetchProducts]);

  // Only show active and featured products
  const products = allProducts.filter(
    (product) =>
      product.is_featured === true &&
      product.is_active === true
  );

  return (
    <section
      id="products"
      className="py-16 bg-slate-50/50 border-y border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-eyebrow">
              Curated Lineup
            </span>

            <h2 className="text-section-title mt-1">
              Featured Products
            </h2>
          </div>

          {/* View All Products Link */}
          <Link
            to="/products"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-slate-600 transition-colors"
          >
            <span>See all products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 animate-pulse"
              >
                <div className="h-72 bg-slate-200 rounded-xl" />

                <div className="h-5 bg-slate-200 rounded mt-4 w-3/4" />

                <div className="h-5 bg-slate-200 rounded mt-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (

          /* Empty state */
          <div className="py-16 text-center">
            <p className="text-slate-500">
              No featured products available at the moment.
            </p>
          </div>

        ) : (

          /* Featured products */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>

        )}

        {/* Mobile View All button below grid */}
        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/products"
            className="inline-flex items-center justify-center w-full py-3 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors"
          >
            See all products
          </Link>
        </div>

      </div>
    </section>
  );
}

export default ProductGrid;
