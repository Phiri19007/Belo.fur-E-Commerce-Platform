
import { create } from 'zustand';

import authService from '../services/authService';
import { tokenStorage } from '../services/tokenStorage';

import { useCartStore } from './cartStore';

import type {
    LoginCredentials,
    RegisterData,
} from '../types/auth.types';

interface AuthState {
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;

    login: (credentials: LoginCredentials) => Promise<void>;

    register: (data: RegisterData) => Promise<void>;

    logout: () => Promise<void>;

    initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    token: tokenStorage.get(),
    isAuthenticated: !!tokenStorage.get(),
    loading: false,

    // =====================================
    // LOGIN
    // =====================================

    login: async (credentials) => {
        set({ loading: true });

        try {
            const response = await authService.login(credentials);

            const token = response.data.token;

            // Save authentication token first
            tokenStorage.set(token);

            set({
                token,
                isAuthenticated: true,
                loading: false,
            });

            // Merge guest cart into authenticated cart
            await useCartStore.getState().mergeGuestCart();

        } catch (error) {
            set({ loading: false });
            throw error;
        }
    },

    // =====================================
    // REGISTER
    // =====================================

    register: async (data) => {
        set({ loading: true });

        try {
            const response = await authService.register(data);

            const token = response.data.token;

            tokenStorage.set(token);

            set({
                token,
                isAuthenticated: true,
                loading: false,
            });

            // Merge guest cart after registration
            await useCartStore.getState().mergeGuestCart();

        } catch (error) {
            set({ loading: false });
            throw error;
        }
    },

    // =====================================
    // LOGOUT
    // =====================================

    logout: async () => {
        try {
            if (tokenStorage.get()) {
                await authService.logout();
            }
        } finally {
            tokenStorage.remove();

            // Reset authenticated cart state.
            // Do not clear guest localStorage.
            useCartStore.getState().resetCart();

            set({
                token: null,
                isAuthenticated: false,
                loading: false,
            });

            // Restore any existing guest cart
            useCartStore.getState().initializeGuestCart();
        }
    },

    // =====================================
    // INITIALIZE AUTHENTICATION
    // =====================================

    initialize: () => {
        const token = tokenStorage.get();

        set({
            token,
            isAuthenticated: !!token,
        });
    },
}));
