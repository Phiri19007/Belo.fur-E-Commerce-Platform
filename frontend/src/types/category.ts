export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    products_count?: number;
}

export interface CreateCategoryData {
    name: string;
    description?: string;
}