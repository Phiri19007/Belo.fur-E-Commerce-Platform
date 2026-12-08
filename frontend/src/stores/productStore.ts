import { create } from 'zustand';

import { productService } from '../services/productService';

import type {
  Product,
  ProductFilters,
  CreateProductPayload,
  UpdateProductPayload,
} from '../types/product';

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  loading: boolean;
  error: string | null;
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  } | null;

  fetchProducts: (filters?: ProductFilters) => Promise<void>;
  fetchProduct: (id: number) => Promise<void>;
  addProduct: (payload: CreateProductPayload) => Promise<void>;
  updateProduct: (id: number, payload: UpdateProductPayload) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  clearError: () => void;
}

export const useProductStore = create<ProductState>((set) => ({
  products: [],
  selectedProduct: null,
  loading: false,
  error: null,
  pagination: null,

  fetchProducts: async (filters) => {
    set({ loading: true, error: null });

    try {
      const response = await productService.getProducts(filters);

      set({
        products: response.data,
        pagination: response.meta,
        loading: false,
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message || 'Failed to load products.',
      });

      throw error;
    }
  },

  fetchProduct: async (id) => {
    set({ loading: true, error: null });

    try {
      const product = await productService.getProduct(id);

      set({
        selectedProduct: product,
        loading: false,
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message || 'Failed to load product.',
      });

      throw error;
    }
  },

  addProduct: async (payload) => {
    set({ loading: true, error: null });

    try {
      const product = await productService.createProduct(payload);

      set((state) => ({
        products: [product, ...state.products],
        loading: false,
      }));
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message || 'Failed to create product.',
      });

      throw error;
    }
  },

  updateProduct: async (id, payload) => {
    set({ loading: true, error: null });

    try {
      const product = await productService.updateProduct(id, payload);

      set((state) => ({
        products: state.products.map((item) =>
          item.id === id ? product : item
        ),
        selectedProduct:
          state.selectedProduct?.id === id
            ? product
            : state.selectedProduct,
        loading: false,
      }));
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message || 'Failed to update product.',
      });

      throw error;
    }
  },

  deleteProduct: async (id) => {
    set({ loading: true, error: null });

    try {
      await productService.deleteProduct(id);

      set((state) => ({
        products: state.products.filter((product) => product.id !== id),
        selectedProduct:
          state.selectedProduct?.id === id
            ? null
            : state.selectedProduct,
        loading: false,
      }));
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message || 'Failed to delete product.',
      });

      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));