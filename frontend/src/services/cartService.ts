
import api from './api';

import type {
  Cart,
  AddToCartPayload,
  UpdateCartItemPayload,
  MergeCartPayload,
} from '../types/cart';

export const cartService = {

  // Get authenticated user's cart
  getCart: async (): Promise<Cart> => {
    const response = await api.get('/v1/cart');

    return response.data.data;
  },

  // Add product to cart
  addToCart: async (
    payload: AddToCartPayload
  ): Promise<Cart> => {
    const response = await api.post(
      '/v1/cart/items',
      payload
    );

    return response.data.data;
  },

  // Update product quantity
  updateCartItem: async (
    productId: number,
    payload: UpdateCartItemPayload
  ): Promise<Cart> => {
    const response = await api.patch(
      `/v1/cart/items/${productId}`,
      payload
    );

    return response.data.data;
  },

  // Remove product from cart
  removeCartItem: async (
    productId: number
  ): Promise<Cart> => {
    const response = await api.delete(
      `/v1/cart/items/${productId}`
    );

    return response.data.data;
  },

  // Clear entire cart
  clearCart: async (): Promise<Cart> => {
    const response = await api.delete('/v1/cart');

    return response.data.data;
  },

  // Merge guest cart into authenticated user's cart
  mergeGuestCart: async (
    payload: MergeCartPayload
  ): Promise<Cart> => {
    const response = await api.post(
      '/v1/cart/merge',
      payload
    );

    return response.data.data;
  },

};

export default cartService;
