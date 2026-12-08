
export interface CartProduct {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sku: string;
  image: string | null;
  price: number;
  sale_price: number | null;
  stock_quantity: number;
}

// Authenticated cart item
export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product: CartProduct;
}

// Guest cart item
export interface GuestCartItem {
  id?: number;
  cart_id: null;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product: CartProduct;
}

// Authenticated cart
export interface Cart {
  id: number;
  user_id: number;
  items: CartItem[];
  total_items: number;
  subtotal: number;
}

// Guest cart
export interface GuestCart {
  id: null;
  user_id: null;
  items: GuestCartItem[];
  total_items: number;
  subtotal: number;
}

// Common cart used by Zustand
export type ActiveCart = Cart | GuestCart;

export interface AddToCartPayload {
  product_id: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface MergeCartPayload {
  items: {
    product_id: number;
    quantity: number;
  }[];
}

export interface CartState {
  cart: ActiveCart | null;
  loading: boolean;
  error: string | null;
}
