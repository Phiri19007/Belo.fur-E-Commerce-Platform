import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import type { Category } from '../../types/category';

interface ProductFilterSidebarProps {
  categories: Category[];
  categoriesLoading: boolean;
  activeCategorySlug: string;
  sliderMaxPrice: number;
  maxPriceLimit: number;
  activeQuickShip: boolean;
  hasActiveFilters: boolean;
  onSelectCategory: (slug: string | null) => void;
  onPriceChange: (price: number) => void;
  onQuickShipChange: (checked: boolean) => void;
  onClearFilters: () => void;
  formatCurrency: (amount: number) => string;
}

export default function ProductFilterSidebar({
  categories,
  categoriesLoading,
  activeCategorySlug,
  sliderMaxPrice,
  maxPriceLimit,
  activeQuickShip,
  hasActiveFilters,
  onSelectCategory,
  onPriceChange,
  onQuickShipChange,
  onClearFilters,
  formatCurrency,
}: ProductFilterSidebarProps) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-slate-700 text-xs shadow-sm">
      {/* Filter Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">Filter</h2>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 transition-colors"
          >
            Reset all
          </button>
        ) : (
          <div className="p-1.5 border border-slate-200 rounded-lg text-slate-600">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Category List */}
      <div className="py-4 border-b border-slate-100">
        <h3 className="font-bold text-slate-900 mb-3 text-sm">Category</h3>
        {categoriesLoading ? (
          <div className="space-y-2.5">
            {[...Array(6)].map((_, idx) => (
              <div key={idx} className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
            ))}
          </div>
        ) : (
          <ul className="space-y-2 font-medium text-slate-600">
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className={`w-full flex items-center justify-between py-1 text-left transition-colors ${
                  !activeCategorySlug ? 'text-slate-950 font-bold' : 'hover:text-slate-900'
                }`}
              >
                <span>All Collections</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </li>
            {categories.map((cat) => {
              const isSelected = activeCategorySlug === cat.slug;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(isSelected ? null : cat.slug)}
                    className={`w-full flex items-center justify-between py-1 text-left transition-colors ${
                      isSelected ? 'text-slate-950 font-bold' : 'hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate pr-2">
                      {cat.name}
                      {typeof cat.products_count === 'number' && (
                        <span className="text-slate-400 font-normal ml-1">
                          ({cat.products_count})
                        </span>
                      )}
                    </span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-slate-950' : 'text-slate-400'
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Price Range Filter */}
      <div className="py-4 border-b border-slate-100">
        <h3 className="font-bold text-slate-900 mb-3 text-sm">Price Range</h3>
        <div className="space-y-3">
          <input
            type="range"
            min={0}
            max={maxPriceLimit}
            step={50}
            value={sliderMaxPrice}
            onChange={(e) => onPriceChange(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-950"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="border border-slate-200 rounded-md px-2.5 py-1 text-slate-600 font-medium">
              $0
            </div>
            <div className="border border-slate-200 rounded-md px-2.5 py-1 text-slate-800 font-semibold">
              {sliderMaxPrice >= maxPriceLimit ? '$10,000+' : formatCurrency(sliderMaxPrice)}
            </div>
          </div>
        </div>
      </div>

      {/* Shipping & Availability */}
      <div className="py-4">
        <h3 className="font-bold text-slate-900 mb-3 text-sm">Delivery</h3>
        <div className="space-y-2.5 text-slate-600">
          <label className="flex items-center space-x-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={activeQuickShip}
              onChange={(e) => onQuickShipChange(e.target.checked)}
              className="rounded border-slate-300 text-slate-950 focus:ring-slate-950 w-3.5 h-3.5 accent-slate-950"
            />
            <span className="font-medium">Quick Ship Only</span>
          </label>
        </div>
      </div>
    </div>
  );
}