import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductFilterSidebar from '../components/products/ProductFilterSidebar';
import ProductGrid from '../components/products/ProductGrid';
import ProductPagination from '../components/products/ProductPagination';
import ProductToolbar from '../components/products/ProductToolbar';

import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useCartStore } from '../stores/cartStore';
import { useToastStore } from '../stores/toastStore';
import { useAuthStore } from '../stores/authStore';

import type { Product, ProductFilters } from '../types/product';
import type { Category } from '../types/category';

const MAX_PRICE_LIMIT = 10000;

export default function ProductsPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Scroll to top on page mount/load
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Local state
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [categoriesLoading, setCategoriesLoading] = useState<boolean>(true);

    const [meta, setMeta] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
    });

    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const [addingProductId, setAddingProductId] = useState<number | null>(null);

    const [sliderMaxPrice, setSliderMaxPrice] = useState<number>(() => {
        const paramMax = searchParams.get('max_price');
        return paramMax ? Number(paramMax) : MAX_PRICE_LIMIT;
    });

    // GLOBAL STORES
    const addToCart = useCartStore((state) => state.addToCart);
    const addGuestItem = useCartStore((state) => state.addGuestItem);
    const showToast = useToastStore((state) => state.showToast);

    const activeCategorySlug = searchParams.get('category') || '';
    const rawSearch = searchParams.get('search') || '';
    const lowerSearch = rawSearch.trim().toLowerCase();

    const activeSort = (searchParams.get('sort') as ProductFilters['sort']) || 'latest';
    const activeQuickShip = searchParams.get('is_quick_ship') === 'true' || searchParams.get('is_quick_ship') === '1';

    const activeMaxPrice = searchParams.get('max_price')
        ? Number(searchParams.get('max_price'))
        : undefined;
    const currentPage = Number(searchParams.get('page') || 1);

    // 1. Check first if the search text matches a category (name or slug) case-insensitively
    const matchedCategory = useMemo(() => {
        if (!lowerSearch) return null;
        return categories.find(
            (c) => c.slug.toLowerCase() === lowerSearch || c.name.toLowerCase() === lowerSearch
        );
    }, [categories, lowerSearch]);

    // Case-insensitive active category match from explicit slug or matched search
    const activeCategory = useMemo(
        () => {
            if (matchedCategory) return matchedCategory;
            return categories.find((c) =>
                c.slug.toLowerCase() === activeCategorySlug.toLowerCase() ||
                c.name.toLowerCase() === activeCategorySlug.toLowerCase()
            );
        },
        [categories, activeCategorySlug, matchedCategory]
    );

    useEffect(() => {
        let isMounted = true;
        categoryService.getAll().then((data) => {
            if (isMounted) {
                setCategories(data);
                setCategoriesLoading(false);
            }
        }).catch((err) => {
            console.error('❌ Failed to load categories:', err);
            if (isMounted) setCategoriesLoading(false);
        });
        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            const currentUrlMax = searchParams.get('max_price');
            if (sliderMaxPrice < MAX_PRICE_LIMIT) {
                if (String(sliderMaxPrice) !== currentUrlMax) {
                    updateParams({ max_price: String(sliderMaxPrice), page: '1' });
                }
            } else if (currentUrlMax) {
                updateParams({ max_price: null, page: '1' });
            }
        }, 400);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sliderMaxPrice]);

    useEffect(() => {
        if ((activeCategorySlug || rawSearch) && categoriesLoading) return;

        let isMounted = true;
        setLoading(true);

        const filters: ProductFilters & { page?: number; min_price?: number; max_price?: number; is_quick_ship?: boolean } = {
            per_page: 10,
            sort: activeSort,
            page: currentPage,
        };

        // 2. If search text matches a category, filter by category_id to show all products in that category
        if (matchedCategory) {
            filters.category_id = matchedCategory.id;
        } else if (activeCategory) {
            filters.category_id = activeCategory.id;
        } else if (lowerSearch) {
            // Otherwise, search by lowercased text query
            filters.search = lowerSearch;
        }

        if (activeMaxPrice !== undefined && activeMaxPrice < MAX_PRICE_LIMIT) {
            filters.min_price = 0;
            filters.max_price = activeMaxPrice;
        }

        if (activeQuickShip) {
            filters.is_quick_ship = true;
        }

        productService
            .getProducts(filters)
            .then((res) => {
                if (isMounted) {
                    setProducts(res.data);
                    setMeta(res.meta);
                }
            })
            .catch((err) => {
                console.error('❌ [ProductsPage] Fetch Error:', err.response?.data || err);
                if (isMounted) showToast('Unable to load products', 'error');
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => { isMounted = false; };
    }, [
        activeCategorySlug,
        activeCategory,
        matchedCategory,
        categoriesLoading,
        lowerSearch,
        activeSort,
        activeMaxPrice,
        activeQuickShip,
        currentPage,
        showToast,
        searchParams,
    ]);

    const updateParams = (updates: Record<string, string | null>) => {
        const next = new URLSearchParams(searchParams);
        Object.entries(updates).forEach(([key, value]) => {
            if (value === null || value === '') {
                next.delete(key);
            } else {
                next.set(key, value);
            }
        });
        setSearchParams(next);
    };

    const handleClearFilters = () => {
        setSliderMaxPrice(MAX_PRICE_LIMIT);
        setSearchParams({});
    };

    // ADD PRODUCT TO CART
    const handleAddToCart = async (product: Product) => {
        if (product.stock_quantity <= 0 || addingProductId === product.id) return;
        setAddingProductId(product.id);

        try {
            const isAuthenticated = useAuthStore.getState().isAuthenticated;

            if (isAuthenticated) {
                // AUTHENTICATED CUSTOMER: USE API
                await addToCart({
                    product_id: product.id,
                    quantity: 1,
                });
            } else {
                // GUEST: USE LOCAL STORAGE
                addGuestItem(product, 1);
            }

            showToast(`Added "${product.name}" to bag!`, 'success');
        } catch (error) {
            console.error('Add to cart failed:', error);
            showToast('Unable to add product to cart. Please try again.', 'error');
        } finally {
            setAddingProductId(null);
        }
    };


    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    const hasActiveFilters = Boolean(
        activeCategorySlug || rawSearch || activeQuickShip || activeMaxPrice !== undefined
    );

    return (
        <div className="bg-white text-slate-800 font-sans antialiased min-h-screen flex flex-col justify-between">
            <div>
                <Header />

                <ProductToolbar
                    activeCategory={activeCategory}
                    activeSort={activeSort}
                    onOpenMobileFilter={() => setIsMobileFilterOpen(true)}
                    onSortChange={(sort) => updateParams({ sort, page: '1' })}
                />

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="flex flex-col lg:flex-row gap-8 items-start">
                        {/* Desktop Sidebar */}
                        <aside className="hidden lg:block w-64 shrink-0 sticky top-24">
                            <ProductFilterSidebar
                                categories={categories}
                                categoriesLoading={categoriesLoading}
                                activeCategorySlug={activeCategorySlug || (matchedCategory ? matchedCategory.slug : '')}
                                sliderMaxPrice={sliderMaxPrice}
                                maxPriceLimit={MAX_PRICE_LIMIT}
                                activeQuickShip={activeQuickShip}
                                hasActiveFilters={hasActiveFilters}
                                onSelectCategory={(slug) => updateParams({ category: slug, search: null, page: '1' })}
                                onPriceChange={setSliderMaxPrice}
                                onQuickShipChange={(checked) =>
                                    updateParams({ is_quick_ship: checked ? 'true' : null, page: '1' })
                                }
                                onClearFilters={handleClearFilters}
                                formatCurrency={formatCurrency}
                            />
                        </aside>

                        {/* Mobile Drawer */}
                        {isMobileFilterOpen && (
                            <div className="fixed inset-0 z-50 lg:hidden flex">
                                <div
                                    className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
                                    onClick={() => setIsMobileFilterOpen(false)}
                                />
                                <div className="relative w-80 max-w-full bg-white h-full p-5 overflow-y-auto z-10 shadow-2xl">
                                    <div className="flex justify-end mb-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsMobileFilterOpen(false)}
                                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <ProductFilterSidebar
                                        categories={categories}
                                        categoriesLoading={categoriesLoading}
                                        activeCategorySlug={activeCategorySlug || (matchedCategory ? matchedCategory.slug : '')}
                                        sliderMaxPrice={sliderMaxPrice}
                                        maxPriceLimit={MAX_PRICE_LIMIT}
                                        activeQuickShip={activeQuickShip}
                                        hasActiveFilters={hasActiveFilters}
                                        onSelectCategory={(slug) => {
                                            updateParams({ category: slug, search: null, page: '1' });
                                            setIsMobileFilterOpen(false);
                                        }}
                                        onPriceChange={setSliderMaxPrice}
                                        onQuickShipChange={(checked) =>
                                            updateParams({ is_quick_ship: checked ? 'true' : null, page: '1' })
                                        }
                                        onClearFilters={handleClearFilters}
                                        formatCurrency={formatCurrency}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Product Grid Area */}
                        <div className="flex-1 w-full">
                            {(rawSearch || !loading) && (
                                <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                                    <p>
                                        Showing <span className="font-semibold text-slate-900">{products.length}</span> of{' '}
                                        <span className="font-semibold text-slate-900">{meta.total}</span> pieces
                                        {rawSearch && (
                                            <span>
                                                {' '}
                                                for &ldquo;<strong className="text-slate-900">{rawSearch}</strong>&rdquo;
                                            </span>
                                        )}
                                    </p>
                                    {rawSearch && (
                                        <button
                                            type="button"
                                            onClick={() => updateParams({ search: null, page: '1' })}
                                            className="text-slate-600 hover:text-slate-950 underline"
                                        >
                                            Clear search
                                        </button>
                                    )}
                                </div>
                            )}

                            <ProductGrid
                                products={products}
                                loading={loading}
                                addingProductId={addingProductId}
                                hasActiveFilters={hasActiveFilters}
                                onAddToCart={handleAddToCart}
                                onClearFilters={handleClearFilters}
                                formatCurrency={formatCurrency}
                            />

                            <ProductPagination
                                currentPage={meta.current_page}
                                lastPage={meta.last_page}
                                total={meta.total}
                                onPageChange={(page) => updateParams({ page: String(page) })}
                            />
                        </div>
                    </div>
                </main>
            </div>

            <Footer onShowToast={(msg) => showToast(msg, 'success')} />
        </div>
    );
}
