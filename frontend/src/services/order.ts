
import api from './api';

import type {
  Order,
  CheckoutData,
  PaginatedResponse,
  OrderStatus,
} from '../types/order.types';

export const orderService = {
  // Checkout
  checkout: async (payload: CheckoutData): Promise<Order> => {
    const response = await api.post('/v1/orders/checkout', payload);
    return response.data.data;
  },

  // Customer orders
  getOrders: async (page = 1): Promise<PaginatedResponse<Order>> => {
    const response = await api.get('/v1/orders', {
      params: { page },
    });

    return response.data;
  },

  // Get single customer order
  getOrder: async (id: number): Promise<Order> => {
    const response = await api.get(`/v1/orders/${id}`);
    return response.data.data;
  },

  // Cancel customer's own order
  cancelOrder: async (id: number): Promise<Order> => {
    const response = await api.patch(
      `/v1/orders/${id}/cancel`
    );

    return response.data.data;
  },

  // Admin orders
  getAdminOrders: async (
    page = 1,
    perPage = 10
  ): Promise<PaginatedResponse<Order>> => {
    const response = await api.get('/v1/admin/orders', {
      params: {
        page,
        per_page: perPage,
      },
    });

    const result = response.data?.data;

    if (result && Array.isArray(result.data) && result.meta) {
      return result;
    }

    if (Array.isArray(response.data?.data) && response.data?.meta) {
      return response.data;
    }

    if (
      Array.isArray(response.data?.data) &&
      response.data?.current_page
    ) {
      return {
        data: response.data.data,
        links: response.data.links,
        meta: {
          current_page: response.data.current_page,
          last_page: response.data.last_page,
          per_page: response.data.per_page,
          total: response.data.total,
        },
      };
    }

    console.error('Unexpected admin orders response:', response.data);

    throw new Error('Invalid response received from server.');
  },

  // Admin update order status
  updateStatus: async (
    id: number,
    status: OrderStatus
  ): Promise<Order> => {
    const response = await api.patch(
      `/v1/admin/orders/${id}/status`,
      { status }
    );

    return response.data.data;
  },

  // Admin cancel any eligible order
  adminCancelOrder: async (id: number): Promise<Order> => {
    const response = await api.patch(
      `/v1/admin/orders/${id}/cancel`
    );

    return response.data.data;
  },
};
