
import api from './api';
import type {
  Product,
  ProductFilters,
  CreateProductPayload,
  UpdateProductPayload,
} from '../types/product';

interface ApiResponse<T> {
  data: T;
  message?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  links: unknown;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export const productService = {
  async getProducts(
    filters?: ProductFilters & { page?: number },
    signal?: AbortSignal
  ) {
    // Normalize boolean filters for Laravel validation
    const params = {
      ...filters,
      ...(filters?.is_quick_ship !== undefined && {
        is_quick_ship: filters.is_quick_ship ? 1 : 0,
      }),
    };

    const response = await api.get<PaginatedResponse<Product>>(
      '/v1/products',
      {
        params,
        signal,
      }
    );

    return response.data;
  },

  async getProduct(id: number, signal?: AbortSignal) {
    const response = await api.get<ApiResponse<Product>>(
      `/v1/products/${id}`,
      {
        signal,
      }
    );

    return response.data.data;
  },

  async createProduct(payload: CreateProductPayload) {
    const response = await api.post<ApiResponse<Product>>(
      '/v1/products',
      payload
    );

    return response.data.data;
  },

  async updateProduct(
    id: number,
    payload: UpdateProductPayload
  ) {
    const response = await api.put<ApiResponse<Product>>(
      `/v1/products/${id}`,
      payload
    );

    return response.data.data;
  },

  async deleteProduct(id: number) {
    const response = await api.delete<ApiResponse<null>>(
      `/v1/products/${id}`
    );

    return response.data;
  },
};
