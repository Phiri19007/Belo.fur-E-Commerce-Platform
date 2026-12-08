
export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  category_id: number;

  name: string;
  slug: string;
  description: string | null;
  sku: string;

  image: string | null;

  price: number;
  sale_price: number | null;

  stock_quantity: number;

  is_active: boolean;
  is_featured: boolean;
  is_quick_ship: boolean;

  category?: {
    id: number;
    name: string;
    slug: string;
  };

  created_at: string;
  updated_at: string;
}

export interface ProductFilters {
  search?: string;
  category_id?: number;
  min_price?: number;
  max_price?: number;
  is_quick_ship?: boolean;
  sort?: 'latest' | 'price_low' | 'price_high' | 'name';
  per_page?: number;
}

export interface CreateProductPayload {
  category: string;
  name: string;
  description?: string;
  sku: string;
  price: number;
  sale_price?: number | null;
  stock_quantity: number;
  image?: string | null;
  is_featured?: boolean;
  is_active?: boolean;
  is_quick_ship?: boolean;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;
