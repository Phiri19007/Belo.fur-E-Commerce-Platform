import { Link } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import type { ProductFilters } from '../../types/product';
import type { Category } from '../../types/category';

interface ProductToolbarProps {
  activeCategory?: Category;
  activeSort: ProductFilters['sort'];
  onOpenMobileFilter: () => void;
  onSortChange: (sort: string) => void;
}

export default function ProductToolbar({
  activeCategory,
  activeSort,
  onOpenMobileFilter,
  onSortChange,
}: ProductToolbarProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <nav className="text-xs text-slate-400 flex items-center space-x-2">
        <Link to="/" className="hover:text-slate-700 transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/products" className="hover:text-slate-700 transition-colors">
          Collection
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-800 font-medium">
          {activeCategory ? activeCategory.name : 'All Furniture'}
        </span>
      </nav>

      <div className="flex items-center justify-between sm:justify-end gap-3">
        <button
          type="button"
          onClick={onOpenMobileFilter}
          className="lg:hidden inline-flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 hidden sm:inline">Sort by:</span>
          <select
            value={activeSort || 'latest'}
            onChange={(e) => onSortChange(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-slate-400"
          >
            <option value="latest">Newest Arrivals</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>
    </div>
  );
}