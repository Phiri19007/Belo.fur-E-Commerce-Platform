import { PackageOpen } from 'lucide-react';
import ProductCard from './ProductCard';
import type { Product } from '../../types/product';

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  addingProductId: number | null;
  hasActiveFilters: boolean;
  onAddToCart: (product: Product) => void;
  onClearFilters: () => void;
  formatCurrency: (amount: number) => string;
}

export default function ProductGrid({
  products,
  loading,
  addingProductId,
  hasActiveFilters,

  onAddToCart,
  onClearFilters,
  formatCurrency,
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="flex flex-col animate-pulse">
            <div className="bg-slate-100 rounded-xl aspect-square w-full" />
            <div className="h-4 bg-slate-100 rounded mt-3 w-3/4" />
            <div className="h-4 bg-slate-100 rounded mt-2 w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="border border-slate-200/80 rounded-2xl py-16 px-6 text-center flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
          <PackageOpen className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">No furniture found</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Try adjusting your price slider, switching categories, or clearing your active search filters.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 px-4 py-2 bg-slate-950 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isAdding={addingProductId === product.id}
          onAddToCart={onAddToCart}
          formatCurrency={formatCurrency}
        />
      ))}
    </div>
  );
}