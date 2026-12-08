
export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  unit_price: number | string;
  quantity: number;
  subtotal: number | string;
}

export interface Order {
  id: number;
  user_id: number;
  order_number: string;

  customer_name: string;
  customer_email: string;
  customer_phone: string;

  shipping_address: string;
  shipping_address_2: string | null;
  shipping_city: string;
  shipping_state: string | null;
  shipping_postal_code: string | null;
  shipping_country: string;

  subtotal: number | string;
  discount: number | string;
  shipping_cost: number | string;
  total: number | string;

  payment_method: string | null;
  delivery_method: string | null;

  status: OrderStatus;
  payment_status: PaymentStatus;

  notes: string | null;

  items: OrderItem[];

  created_at: string;
  updated_at: string;
}

export interface CheckoutData {
  customer_name: string;
  customer_email: string;
  customer_phone: string;

  shipping_address: string;
  shipping_address_2?: string;
  shipping_city: string;
  shipping_state?: string;
  shipping_postal_code?: string;
  shipping_country: string;

  payment_method: string;
  delivery_method: string;

  notes?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}
