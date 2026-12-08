
import { create } from 'zustand';
import { isAxiosError } from 'axios';

import cartService from '../services/cartService';

import type {
  CartState,
  CartProduct,
  AddToCartPayload,
  UpdateCartItemPayload,
} from '../types/cart';

import {
  getGuestCart,
  addGuestCartItem,
  updateGuestCartItem,
  removeGuestCartItem,
  emptyGuestCart,
  clearGuestCart,
} from '../components/utils/guestCart';

interface CartStore extends CartState {
  // GUEST CART
  initializeGuestCart: () => void;

  addGuestItem: (
    product: CartProduct,
    quantity: number
  ) => void;

  updateGuestItem: (
    productId: number,
    quantity: number
  ) => void;

  removeGuestItem: (productId: number) => void;

  clearGuestItems: () => void;

  // AUTHENTICATED CART
  fetchCart: () => Promise<void>;

  addToCart: (
    payload: AddToCartPayload
  ) => Promise<void>;

  updateCartItem: (
    productId: number,
    payload: UpdateCartItemPayload
  ) => Promise<void>;

  removeCartItem: (productId: number) => Promise<void>;

  clearCart: () => Promise<void>;

  // MERGE GUEST CART
  mergeGuestCart: () => Promise<void>;

  // GENERAL
  resetCart: () => void;
  clearError: () => void;
}

const getCartErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (isAxiosError(error)) {
    const validationErrors = error.response?.data?.errors;

    const firstValidationError = validationErrors
      ? Object.values(validationErrors)[0] as string[] | undefined
      : undefined;

    return (
      firstValidationError?.[0] ||
      error.response?.data?.message ||
      error.message ||
      fallback
    );
  }

  return error instanceof Error
    ? error.message
    : fallback;
};

export const useCartStore = create<CartStore>((set, get) => ({
  cart: null,
  loading: false,
  error: null,

  // =====================================
  // INITIALIZE GUEST CART
  // =====================================

  initializeGuestCart: () => {
    const cart = getGuestCart();

    set({
      cart,
      loading: false,
      error: null,
    });
  },

  // =====================================
  // ADD GUEST ITEM
  // =====================================

  addGuestItem: (product, quantity) => {
    const cart = addGuestCartItem(product, quantity);

    set({
      cart,
      error: null,
    });
  },

  // =====================================
  // UPDATE GUEST ITEM
  // =====================================

  updateGuestItem: (productId, quantity) => {
    const cart = updateGuestCartItem(
      productId,
      quantity
    );

    set({
      cart,
      error: null,
    });
  },

  // =====================================
  // REMOVE GUEST ITEM
  // =====================================

  removeGuestItem: (productId) => {
    const cart = removeGuestCartItem(productId);

    set({
      cart,
      error: null,
    });
  },

  // =====================================
  // CLEAR GUEST CART
  // =====================================

  clearGuestItems: () => {
    const cart = emptyGuestCart();

    set({
      cart,
      error: null,
    });
  },

  // =====================================
  // FETCH AUTHENTICATED CART
  // =====================================

  fetchCart: async () => {
    set({
      loading: true,
      error: null,
    });

    try {
      const cart = await cartService.getCart();

      set({
        cart,
        loading: false,
      });
    } catch (error: unknown) {
      set({
        loading: false,
        error: getCartErrorMessage(
          error,
          'Failed to fetch cart.'
        ),
      });

      throw error;
    }
  },

  // =====================================
  // ADD AUTHENTICATED ITEM
  // =====================================

  addToCart: async (payload) => {
    set({
      loading: true,
      error: null,
    });

    try {
      const cart = await cartService.addToCart(payload);

      set({
        cart,
        loading: false,
      });
    } catch (error: unknown) {
      set({
        loading: false,
        error: getCartErrorMessage(
          error,
          'Failed to add product to cart.'
        ),
      });

      throw error;
    }
  },

  // =====================================
  // UPDATE AUTHENTICATED ITEM
  // =====================================

  updateCartItem: async (productId, payload) => {
    set({
      loading: true,
      error: null,
    });

    try {
      const cart = await cartService.updateCartItem(
        productId,
        payload
      );

      set({
        cart,
        loading: false,
      });
    } catch (error: unknown) {
      set({
        loading: false,
        error: getCartErrorMessage(
          error,
          'Failed to update cart item.'
        ),
      });

      throw error;
    }
  },

  // =====================================
  // REMOVE AUTHENTICATED ITEM
  // =====================================

  removeCartItem: async (productId) => {
    set({
      loading: true,
      error: null,
    });

    try {
      const cart = await cartService.removeCartItem(
        productId
      );

      set({
        cart,
        loading: false,
      });
    } catch (error: unknown) {
      set({
        loading: false,
        error: getCartErrorMessage(
          error,
          'Failed to remove cart item.'
        ),
      });

      throw error;
    }
  },

  // =====================================
  // CLEAR AUTHENTICATED CART
  // =====================================

  clearCart: async () => {
    set({
      loading: true,
      error: null,
    });

    try {
      const cart = await cartService.clearCart();

      set({
        cart,
        loading: false,
      });
    } catch (error: unknown) {
      set({
        loading: false,
        error: getCartErrorMessage(
          error,
          'Failed to clear cart.'
        ),
      });

      throw error;
    }
  },

  // =====================================
  // MERGE GUEST CART AFTER LOGIN
  // =====================================

  mergeGuestCart: async () => {
    const guestCart = getGuestCart();

    // No guest items? Just fetch API cart.
    if (guestCart.items.length === 0) {
      await get().fetchCart();
      return;
    }

    set({
      loading: true,
      error: null,
    });

    try {
      const cart = await cartService.mergeGuestCart({
        items: guestCart.items.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
      });

      // Update authenticated cart
      set({
        cart,
        loading: false,
        error: null,
      });

      // Remove guest cart only after successful merge
      clearGuestCart();

    } catch (error: unknown) {
      set({
        loading: false,
        error: getCartErrorMessage(
          error,
          'Failed to merge guest cart.'
        ),
      });

      throw error;
    }
  },

  // =====================================
  // RESET LOCAL CART STATE
  // =====================================

  resetCart: () => {
    set({
      cart: null,
      loading: false,
      error: null,
    });
  },

  // =====================================
  // CLEAR ERROR
  // =====================================

  clearError: () => {
    set({ error: null });
  },
}));
