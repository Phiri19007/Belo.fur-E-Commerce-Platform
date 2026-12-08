import { create } from "zustand";
import { isAxiosError } from "axios";
import { categoryService } from "../services/categoryService";

import type {
    Category,
    CreateCategoryData,
} from "../types/category";
import type { ApiErrorResponse } from "../types/api.types";

interface CategoryState {
    categories: Category[];
    loading: boolean;
    isSubmitting: boolean;
    isDeletingId: number | null;
    error: string | null;

    fetchCategories: () => Promise<void>;

    addCategory: (data: CreateCategoryData) => Promise<void>;

    deleteCategory: (id: number) => Promise<void>;

    clearError: () => void;
}

const getCategoryErrorMessage = (
    error: unknown,
    fallback: string,
): string => {
    if (isAxiosError<ApiErrorResponse>(error)) {
        const firstValidationError = error.response?.data?.errors
            ? Object.values(error.response.data.errors)[0]?.[0]
            : undefined;

        return (
            firstValidationError ||
            error.response?.data?.message ||
            error.message ||
            fallback
        );
    }

    return error instanceof Error ? error.message : fallback;
};

export const useCategoryStore = create<CategoryState>((set) => ({

    categories: [],
    loading: false,
    isSubmitting: false,
    isDeletingId: null,
    error: null,

    // FETCH CATEGORIES
    fetchCategories: async () => {
        set({ loading: true, error: null });

        try {
            const categories = await categoryService.getAll();

            set({
                categories,
                loading: false,
            });

        } catch (error: unknown) {
            set({
                loading: false,
                error: getCategoryErrorMessage(
                    error,
                    "Failed to fetch categories.",
                ),
            });
        }
    },

    // ADD CATEGORY
    addCategory: async (data) => {
        set({ loading: true, isSubmitting: true, error: null });

        try {
            const category = await categoryService.create(data);

            set((state) => ({
                categories: [category, ...state.categories],
                loading: false,
                isSubmitting: false,
            }));

        } catch (error: unknown) {
            set({
                loading: false,
                isSubmitting: false,
                error: getCategoryErrorMessage(
                    error,
                    "Failed to create category.",
                ),
            });

            throw error;
        }
    },

    // DELETE CATEGORY
    deleteCategory: async (id) => {
        set({ loading: true, isDeletingId: id, error: null });

        try {
            await categoryService.delete(id);

            set((state) => ({
                categories: state.categories.filter(
                    (category) => category.id !== id
                ),
                loading: false,
                isDeletingId: null,
            }));

        } catch (error: unknown) {
            set({
                loading: false,
                isDeletingId: null,
                error: getCategoryErrorMessage(
                    error,
                    "Failed to delete category.",
                ),
            });

            throw error;
        }
    },

    // CLEAR ERROR
    clearError: () => set({ error: null }),

}));