
import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  Package,
  Users,
  Settings,
  Plus,
  ChevronRight,
  Tags,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import StatCards from '../components/dashboard/StatCards';

import RecentOrdersTable from '../components/dashboard/RecentOrdersTable';

import InventoryOverview from '../components/dashboard/InventoryOverview';

import AddProductModal, {
  type NewProductPayload,
} from '../components/dashboard/AddProductModal';

import EditProductModal from '../components/dashboard/EditProductModal';

import ProductsTab, {
  type StorefrontProduct,
} from '../components/dashboard/ProductsTab';

import CatalogTab from '../components/dashboard/CatalogTab';
import CustomersTab from '../components/dashboard/CustomersTab';
import SettingsTab from '../components/dashboard/SettingsTab';
import CategoryManager from '../components/dashboard/CategoryManager';

import { useUserStore } from '../stores/userStore';
import { useToastStore } from '../stores/toastStore';
import { useProductStore } from '../stores/productStore';

import type {
  UpdateProductPayload,
} from '../types/product';





type DashboardTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'catalog'
  | 'customers'
  | 'settings';

function DashboardPage() {

  const [activeTab, setActiveTab] =
    useState<DashboardTab>('overview');

  const [isAddModalOpen, setIsAddModalOpen] =
    useState(false);

  const [editingProduct, setEditingProduct] =
    useState<StorefrontProduct | null>(null);

  const user = useUserStore((state) => state.user);
  const showToast = useToastStore((state) => state.showToast);

  // PRODUCT STORE
  const {
    products: apiProducts,
    loading: productsLoading,
    error: productsError,
    fetchProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    clearError,
  } = useProductStore();

  // FETCH PRODUCTS WHEN DASHBOARD LOADS
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);


  // MAP API PRODUCTS TO DASHBOARD PRODUCTS
  const products: StorefrontProduct[] = useMemo(
    () =>
      apiProducts.map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category?.name ?? '',
        price: Number(product.sale_price ?? product.price),
        stock: product.stock_quantity,
        featured: product.is_featured,
        published: product.is_active,
        image: product.image ?? '',
      })),
    [apiProducts]
  );



  // ADD PRODUCT
const handleAddProduct = async (payload: NewProductPayload) => {
  try {
    await addProduct({
      name: payload.name,
      category: payload.category,
      price: payload.price,
      stock_quantity: payload.stock,
      description: payload.description,
      image: payload.image || null,
      sku: `BF-${Date.now()}`,
    });

    showToast(`Published "${payload.name}"`, 'success');

    await fetchProducts();

  } catch (error) {
    console.error('Product creation failed:', error);

    showToast('Failed to create product.', 'error');

    throw new Error('Product creation failed');
  }
};

  // UPDATE PRODUCT

const handleSaveEditedProduct = async (
  updated: StorefrontProduct
) => {
  try {
    const productData: UpdateProductPayload = {
      name: updated.name.trim(),
      sku: updated.sku.trim(),
      category: updated.category,
      price: updated.price,
      sale_price: updated.sale_price ?? null,
      stock_quantity: updated.stock,
      image: updated.image || null,
      is_featured: updated.featured,
      is_active: updated.published,
    };

    await updateProduct(updated.id, productData);

    setEditingProduct(null);

    showToast(
      `Updated "${updated.name}" successfully`,
      'success'
    );

  } catch (error) {
    console.error('Product update failed:', error);

    showToast(
      'Failed to update product.',
      'error'
    );
  }
};


  // TOGGLE FEATURED
  const handleToggleFeatured = async (id: number) => {
    const target = products.find((p) => p.id === id);

    if (!target) return;

    try {
      await updateProduct(id, {
        is_featured: !target.featured,
      });

      showToast(
        target.featured
          ? `Removed "${target.name}" from featured`
          : `Marked "${target.name}" as featured`,
        'info'
      );
    } catch {
      showToast(
        'Failed to update featured status.',
        'error'
      );
    }
  };

  // TOGGLE PUBLISHED
  const handleTogglePublished = async (id: number) => {
    const target = products.find((p) => p.id === id);

    if (!target) return;

    try {
      await updateProduct(id, {
        is_active: !target.published,
      });

      showToast(
        target.published
          ? `Unpublished "${target.name}"`
          : `Published "${target.name}" live`,
        'success'
      );
    } catch {
      showToast(
        'Failed to update publishing status.',
        'error'
      );
    }
  };

  // RESTOCK PRODUCT
  const handleRestockProduct = async (id: number) => {
    const target = products.find((p) => p.id === id);

    if (!target) return;

    try {
      await updateProduct(id, {
        stock_quantity: target.stock + 5,
      });

      showToast(
        `Added +5 units to "${target.name}"`,
        'success'
      );
    } catch {
      showToast(
        'Failed to restock product.',
        'error'
      );
    }
  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (id: number) => {
    const target = products.find((p) => p.id === id);

    if (!target) return;

    try {
      await deleteProduct(id);

      showToast(
        `Removed "${target.name}" from catalog`,
        'info'
      );
    } catch {
      showToast(
        'Failed to delete product.',
        'error'
      );
    }
  };

  // NAVIGATION
  const navItems: {
    id: DashboardTab;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
      {
        id: 'overview',
        label: 'Overview',
        icon: LayoutDashboard,
      },
      {
        id: 'orders',
        label: 'Orders',
        icon: ShoppingBag,
      },
      {
        id: 'products',
        label: 'Products',
        icon: Tag,
      },
      {
        id: 'categories',
        label: 'Categories',
        icon: Tags,
      },
      {
        id: 'catalog',
        label: 'Catalog',
        icon: Package,
      },
      {
        id: 'customers',
        label: 'Customers',
        icon: Users,
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: Settings,
      },
    ];

  return (
    <div className="bg-white text-slate-800 font-sans antialiased min-h-screen flex flex-col justify-between">

      {/* ADD PRODUCT MODAL */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddProduct={handleAddProduct}
      />

      {/* EDIT PRODUCT MODAL */}
      <EditProductModal
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onSaveProduct={handleSaveEditedProduct}
      />

      <div>
        <Header />

        {/* BREADCRUMB */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-b border-slate-100">
          <nav className="text-xs text-slate-400 flex items-center space-x-2 font-medium">
            <Link
              to="/"
              className="hover:text-slate-700 transition-colors"
            >
              Home
            </Link>

            <ChevronRight className="w-3 h-3 text-slate-300" />

            <span className="text-slate-800 font-semibold">
              Platform Dashboard
            </span>
          </nav>
        </div>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

          {/* PAGE HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-950 tracking-tight">
                Welcome back
                {user?.name
                  ? `, ${user.name.split(' ')[0]}`
                  : ''}
              </h1>

              <p className="text-xs text-slate-500 mt-1">
                Manage your Belo.fur storefront, orders, and collection inventory.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          {/* NAVIGATION */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200/70">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold transition-all relative whitespace-nowrap ${isActive
                      ? 'text-slate-950'
                      : 'text-slate-500 hover:text-slate-900'
                    }`}
                >
                  <Icon className="w-4 h-4" />

                  <span>{item.label}</span>

                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-slate-950" />
                  )}
                </button>
              );
            })}
          </div>

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <StatCards />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                <div className="lg:col-span-8">
                  <RecentOrdersTable/>
                </div>

                <div className="lg:col-span-4">
                  <InventoryOverview
                    onRestock={(name) => {
                      const found = products.find(
                        (p) => p.name === name
                      );

                      if (found) {
                        handleRestockProduct(found.id);
                      }
                    }}
                  />
                </div>

              </div>
            </>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <RecentOrdersTable />
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <>
              {productsLoading ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading products...
                </div>
              ) : productsError ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-red-500">
                    {productsError}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      clearError();
                      fetchProducts();
                    }}
                    className="mt-3 text-sm font-semibold underline"
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <ProductsTab
                  products={products}
                  onToggleFeatured={handleToggleFeatured}
                  onTogglePublished={handleTogglePublished}
                  onEditProduct={(product) =>
                    setEditingProduct(product)
                  }
                  onOpenAddModal={() =>
                    setIsAddModalOpen(true)
                  }
                />
              )}
            </>
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <CategoryManager />
          )}

          {/* CATALOG */}
          {activeTab === 'catalog' && (
            <CatalogTab
              products={products}
              onRestock={handleRestockProduct}
              onDelete={handleDeleteProduct}
              onOpenAddModal={() =>
                setIsAddModalOpen(true)
              }
            />
          )}

          {/* CUSTOMERS */}
          {activeTab === 'customers' && (
            <CustomersTab />
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <SettingsTab
              onSave={(msg, type = 'success') =>
                showToast(msg, type)
              }
            />
          )}

        </main>
      </div>

      <Footer onShowToast={showToast} />
    </div>
  );
}

export default DashboardPage;
