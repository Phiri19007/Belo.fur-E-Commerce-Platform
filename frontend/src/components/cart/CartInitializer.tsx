
import { useEffect } from 'react';
import { useCartStore } from '../../stores/cartStore';

interface CartInitializerProps {
  isAuthenticated: boolean;
  children: React.ReactNode;
}

const CartInitializer = ({
  isAuthenticated,
  children,
}: CartInitializerProps) => {
  const initializeGuestCart = useCartStore(
    state => state.initializeGuestCart
  );

  const fetchCart = useCartStore(
    state => state.fetchCart
  );

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart().catch(() => {
        // Error is already stored in Zustand.
      });
    } else {
      initializeGuestCart();
    }
  }, [
    isAuthenticated,
    initializeGuestCart,
    fetchCart,
  ]);

  return <>{children}</>;
};

export default CartInitializer;
