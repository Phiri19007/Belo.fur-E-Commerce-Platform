
import { create } from 'zustand';

import { orderService } from '../services/order';

import type {
    Order,
    CheckoutData,
    PaginatedResponse,
} from '../types/order.types';

interface OrderState {

    // Data
    orders: Order[];
    selectedOrder: Order | null;

    pagination: PaginatedResponse<Order>['meta'] | null;

    // Loading states
    isCheckingOut: boolean;
    isLoadingOrders: boolean;
    isLoadingOrder: boolean;
    isCancellingOrder: boolean;

    // Error
    error: string | null;

    // Actions
    checkout: (payload: CheckoutData) => Promise<Order>;

    fetchOrders: (page?: number) => Promise<void>;

    fetchOrder: (orderId: number) => Promise<Order>;

    cancelOrder: (orderId: number) => Promise<Order>;

    clearSelectedOrder: () => void;

    clearError: () => void;

    reset: () => void;
}

export const useOrderStore = create<OrderState>((set) => ({

    // Initial state
    orders: [],
    selectedOrder: null,
    pagination: null,

    isCheckingOut: false,
    isLoadingOrders: false,
    isLoadingOrder: false,
    isCancellingOrder: false,

    error: null,

    /**
     * Checkout
     */
    checkout: async (payload) => {

        set({
            isCheckingOut: true,
            error: null,
        });

        try {
            const order = await orderService.checkout(payload);

            set((state) => ({
                orders: [
                    order,
                    ...state.orders.filter(
                        (item) => item.id !== order.id
                    ),
                ],

                selectedOrder: order,

                isCheckingOut: false,
            }));

            return order;

        } catch (error: any) {

            const message =
                error.response?.data?.message ||
                error.message ||
                'Failed to place order.';

            set({
                error: message,
                isCheckingOut: false,
            });

            throw error;
        }
    },

    /**
     * Fetch order history
     */
    fetchOrders: async (page = 1) => {

        set({
            isLoadingOrders: true,
            error: null,
        });

        try {
            const response = await orderService.getOrders(page);

            set({
                orders: response.data,
                pagination: response.meta,
                isLoadingOrders: false,
            });

        } catch (error: any) {

            set({
                error:
                    error.response?.data?.message ||
                    'Failed to fetch orders.',

                isLoadingOrders: false,
            });

            throw error;
        }
    },

    /**
     * Fetch individual order
     */
    fetchOrder: async (orderId) => {

        set({
            isLoadingOrder: true,
            error: null,
        });

        try {
            const order = await orderService.getOrder(orderId);

            set({
                selectedOrder: order,
                isLoadingOrder: false,
            });

            return order;

        } catch (error: any) {

            set({
                error:
                    error.response?.data?.message ||
                    'Failed to fetch order.',

                isLoadingOrder: false,
            });

            throw error;
        }
    },

    /**
     * Cancel customer's own order
     */
    cancelOrder: async (orderId) => {

        set({
            isCancellingOrder: true,
            error: null,
        });

        try {
            const order = await orderService.cancelOrder(orderId);

            set((state) => ({
                orders: state.orders.map((item) =>
                    item.id === orderId ? order : item
                ),

                selectedOrder:
                    state.selectedOrder?.id === orderId
                        ? order
                        : state.selectedOrder,

                isCancellingOrder: false,
            }));

            return order;

        } catch (error: any) {

            const message =
                error.response?.data?.message ||
                error.response?.data?.errors?.status?.[0] ||
                error.response?.data?.errors?.order?.[0] ||
                error.message ||
                'Failed to cancel order.';

            set({
                error: message,
                isCancellingOrder: false,
            });

            throw error;
        }
    },

    /**
     * Clear selected order
     */
    clearSelectedOrder: () => {
        set({ selectedOrder: null });
    },

    /**
     * Clear error
     */
    clearError: () => {
        set({ error: null });
    },

    /**
     * Reset store
     */
    reset: () => {
        set({
            orders: [],
            selectedOrder: null,
            pagination: null,

            isCheckingOut: false,
            isLoadingOrders: false,
            isLoadingOrder: false,
            isCancellingOrder: false,

            error: null,
        });
    },

}));
