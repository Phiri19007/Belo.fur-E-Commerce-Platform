import Header from '../components/Header';
import Hero from '../components/Hero';
import CategoryGrid from '../components/CategoryGrid';
import ProductGrid from '../components/ProductGrid';
import PhilosophyBanner from '../components/PhilosophyBanner';
import Footer from '../components/Footer';

import { useToastStore } from '../stores/toastStore';
import { useCartStore } from '../stores/cartStore';
import { useAuthStore } from '../stores/authStore';

import type { Product } from '../types/product';

function HomePage() {
  // GLOBAL TOAST STORE
  const showToast = useToastStore(
    (state) => state.showToast
  );

  // GLOBAL CART STORE
  const addToCart = useCartStore(
    (state) => state.addToCart
  );

  const addGuestItem = useCartStore(
    (state) => state.addGuestItem
  );

  // REUSABLE NOTIFICATION
  const triggerToast = (
    message: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'success'
  ) => {
    showToast(message, type);
  };

  // ADD PRODUCT TO CART
  const handleAddToCart = async (product: Product) => {
    try {
      const isAuthenticated =
        useAuthStore.getState().isAuthenticated;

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

      triggerToast(
        `Added "${product.name}" to bag!`,
        'success'
      );
    } catch (error) {
      console.error('Add to cart failed:', error);

      triggerToast(
        'Unable to add product to cart. Please try again.',
        'error'
      );
    }
  };


  return (
    <div className="bg-white text-slate-800 font-['Plus_Jakarta_Sans',sans-serif] antialiased min-h-screen flex flex-col justify-between">

      <div>
        <Header />

        <main>
          <Hero />

          <CategoryGrid />

          <ProductGrid
            onAddToCart={handleAddToCart}
          />

          <PhilosophyBanner />
        </main>
      </div>

      <Footer onShowToast={triggerToast} />

    </div>
  );
}

export default HomePage;
