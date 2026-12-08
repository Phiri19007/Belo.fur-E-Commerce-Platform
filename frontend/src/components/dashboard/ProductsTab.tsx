
import { useEffect, useState } from 'react';
import {
  Search,
  Plus,
  Tags,
} from 'lucide-react';

import { useCategoryStore } from '../../stores/categoryStore';
import AdminProductCard from './products/AdminProductCard';

export interface StorefrontProduct {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  sale_price?: number | null;
  stock: number;
  featured: boolean;
  published: boolean;
  image: string;
}

interface ProductsTabProps {
  products: StorefrontProduct[];
  onToggleFeatured: (id: number) => void;
  onTogglePublished: (id: number) => void;
  onEditProduct: (product: StorefrontProduct) => void;
  onOpenAddModal: () => void;
}

function ProductsTab({
  products,
  onToggleFeatured,
  onTogglePublished,
  onEditProduct,
  onOpenAddModal,
}: ProductsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Get categories from Zustand
  const {
    categories,
    fetchCategories,
    loading,
  } = useCategoryStore();

  // Fetch categories when component mounts
  useEffect(() => {
    if (categories.length === 0) {
      fetchCategories();
    }
  }, [categories.length, fetchCategories]);

  // Dynamic category filters
  const categoryOptions = [
    'All',
    ...categories.map((category) => category.name),
  ];

  // Reset filter if selected category was deleted
  useEffect(() => {
    if (
      categoryFilter !== 'All' &&
      !categories.some((category) => category.name === categoryFilter)
    ) {
      setCategoryFilter('All');
    }
  }, [categories, categoryFilter]);

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' ||
      product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5">

      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">

        {/* Dynamic Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">

          {categoryOptions.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}

          {loading && categories.length === 0 && (
            <span className="text-xs text-slate-400">
              Loading categories...
            </span>
          )}

        </div>

        {/* Search and Add Product */}
        <div className="flex items-center gap-2.5">

          <div className="relative flex items-center flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or SKU..."
              className="w-full sm:w-56 pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-slate-950 focus:outline-none transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>

        </div>
      </div>

      {/* Product Cards Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-16 flex flex-col items-center justify-center">

          <Tags className="w-8 h-8 text-slate-300" />

          <h3 className="text-sm font-bold text-slate-800 mt-3">
            No products found
          </h3>

          <p className="text-xs text-slate-400 mt-1">
            Try changing your search or category filter.
          </p>

        </div>
      ) : (
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
  {filteredProducts.map((product) => (
    <AdminProductCard
      key={product.id}
      product={product}
      onToggleFeatured={onToggleFeatured}
      onTogglePublished={onTogglePublished}
      onEditProduct={onEditProduct}
    />
  ))}
</div>
      )}

    </div>
  );
}

export default ProductsTab;
