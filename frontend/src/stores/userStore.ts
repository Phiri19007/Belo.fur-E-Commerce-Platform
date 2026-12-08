import { create } from 'zustand';

import userService from '../services/userService';
import { tokenStorage } from '../services/tokenStorage';

import type {
    User,
    UpdateProfileData,
} from '../types/user.types';

interface UserState {
    user: User | null;
    loading: boolean;
    initialized: boolean;

    fetchUser: () => Promise<User>;
    initializeUser: () => Promise<void>;

    updateProfile: (data: UpdateProfileData) => Promise<User>;

    changePassword: (data: {
        current_password: string;
        password: string;
        password_confirmation: string;
    }) => Promise<void>;

    clearUser: () => void;
}

export const useUserStore = create<UserState>((set) => ({
    user: null,
    loading: false,
    initialized: false,

    fetchUser: async () => {
        console.log('👤 Fetching authenticated user...');

        set({ loading: true });

        try {
            const response = await userService.getProfile();

            set({
                user: response.data,
                loading: false,
                initialized: true,
            });

            console.log('✅ User restored:', response.data);

            return response.data;
        } catch (error) {
            console.error('❌ Failed to restore user:', error);

            set({
                user: null,
                loading: false,
                initialized: true,
            });

            throw error;
        }
    },

    initializeUser: async () => {
        const token = tokenStorage.get();

        if (!token) {
            console.log('ℹ️ No authentication token found');

            set({
                user: null,
                loading: false,
                initialized: true,
            });

            return;
        }

        try {
            await useUserStore.getState().fetchUser();
        } catch {
            tokenStorage.remove();

            set({
                user: null,
                loading: false,
                initialized: true,
            });
        }
    },

    updateProfile: async (data) => {
        set({ loading: true });

        try {
            const response = await userService.updateProfile(data);

            set({
                user: response.data,
                loading: false,
            });

            return response.data;
        } catch (error) {
            set({ loading: false });
            throw error;
        }
    },

    changePassword: async (data) => {
        set({ loading: true });

        try {
            await userService.changePassword(data);
            set({ loading: false });
        } catch (error) {
            set({ loading: false });
            throw error;
        }
    },

    clearUser: () => {
        tokenStorage.remove();

        set({
            user: null,
            loading: false,
        });
    },
}));