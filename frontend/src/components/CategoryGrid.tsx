import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useCategoryStore } from '../stores/categoryStore';
import { useProductStore } from '../stores/productStore';

function CategoryGrid() {
  const navigate = useNavigate();

  const categories = useCategoryStore(
    (state) => state.categories
  );

  const categoriesLoading = useCategoryStore(
    (state) => state.loading
  );

  const fetchCategories = useCategoryStore(
    (state) => state.fetchCategories
  );

  const products = useProductStore(
    (state) => state.products
  );

  const productsLoading = useProductStore(
    (state) => state.loading
  );

  const fetchProducts = useProductStore(
    (state) => state.fetchProducts
  );

  useEffect(() => {
    fetchCategories();
    fetchProducts().catch(() => {
      // Product errors are already handled by the store.
    });
  }, [fetchCategories, fetchProducts]);

  const loading = categoriesLoading || productsLoading;

  if (loading) {
    return (
      <section
        id="categories"
        className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-10 text-center lg:text-left">
          <span className="text-eyebrow">
            Space Architecture
          </span>

          <h2 className="text-section-title mt-1">
            Featured Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="aspect-3/4 rounded-xl bg-slate-200 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="categories"
      className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="mb-10 text-center lg:text-left">
        <span className="text-eyebrow">
          Space Architecture
        </span>

        <h2 className="text-section-title mt-1">
          Featured Categories
        </h2>
      </div>

      {categories.length === 0 ? (
        <p className="text-center text-slate-500 py-10">
          No categories available.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {categories.map((category) => {
            // Find one product belonging to this category
            const product = products.find(
              (item) =>
                item.category_id === category.id &&
                item.image
            );

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  navigate(`/products?category=${category.slug}`);
                }}
                className="group relative rounded-xl overflow-hidden bg-slate-100 aspect-3/4 cursor-pointer border border-slate-200/60 text-left"
              >
                {product?.image ? (
                  <img
                    src={product.image}
                    alt={`${category.name} - ${product.name}`}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-200">
                    <span className="text-slate-500 text-sm">
                      No products available
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5">
                  <h3 className="text-card-overlay-title text-white">
                    {category.name}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CategoryGrid;