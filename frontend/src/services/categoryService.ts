import api from "./api";
import type {
    Category,
    CreateCategoryData,
} from "../types/category";

const CATEGORY_URL = "/v1/categories";

export const categoryService = {

    // Fetch all categories
    async getAll(): Promise<Category[]> {
        const response = await api.get(CATEGORY_URL);

        return response.data;
    },

    // Create a category
    async create(data: CreateCategoryData): Promise<Category> {
        const response = await api.post(CATEGORY_URL, data);

        return response.data.category;
    },

    // Delete a category
    async delete(id: number): Promise<void> {
        await api.delete(`${CATEGORY_URL}/${id}`);
    },

};