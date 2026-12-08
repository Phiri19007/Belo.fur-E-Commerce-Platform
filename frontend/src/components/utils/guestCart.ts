
import type {
  GuestCart,
  GuestCartItem,
  CartProduct,
} from '../../types/cart';

const GUEST_CART_KEY = 'belofur_guest_cart';

export const createEmptyGuestCart = (): GuestCart => ({
  id: null,
  user_id: null,
  items: [],
  total_items: 0,
  subtotal: 0,
});

export const recalculateGuestCart = (
  items: GuestCartItem[]
): GuestCart => {
  const updatedItems: GuestCartItem[] = items.map(
    (item: GuestCartItem) => ({
      ...item,
      subtotal: item.unit_price * item.quantity,
    })
  );

  return {
    id: null,
    user_id: null,
    items: updatedItems,
    total_items: updatedItems.reduce(
      (total: number, item: GuestCartItem) =>
        total + item.quantity,
      0
    ),
    subtotal: updatedItems.reduce(
      (total: number, item: GuestCartItem) =>
        total + item.subtotal,
      0
    ),
  };
};

export const getGuestCart = (): GuestCart => {
  try {
    if (typeof window === 'undefined') {
      return createEmptyGuestCart();
    }

    const stored = localStorage.getItem(GUEST_CART_KEY);

    if (!stored) {
      return createEmptyGuestCart();
    }

    const parsed: unknown = JSON.parse(stored);

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('items' in parsed) ||
      !Array.isArray(parsed.items)
    ) {
      return createEmptyGuestCart();
    }

    return recalculateGuestCart(
      parsed.items as GuestCartItem[]
    );
  } catch {
    return createEmptyGuestCart();
  }
};

export const saveGuestCart = (cart: GuestCart): void => {
  if (typeof window === 'undefined') return;

  localStorage.setItem(
    GUEST_CART_KEY,
    JSON.stringify(cart)
  );
};

export const clearGuestCart = (): void => {
  if (typeof window === 'undefined') return;

  localStorage.removeItem(GUEST_CART_KEY);
};

export const addGuestCartItem = (
  product: CartProduct,
  quantity: number
): GuestCart => {
  const cart = getGuestCart();

  const existingItem = cart.items.find(
    (item: GuestCartItem) =>
      item.product_id === product.id
  );

  let items: GuestCartItem[];

  if (existingItem) {
    items = cart.items.map((item: GuestCartItem) =>
      item.product_id === product.id
        ? {
            ...item,
            quantity: item.quantity + quantity,
          }
        : item
    );
  } else {
    const unitPrice = product.sale_price ?? product.price;

    items = [
      ...cart.items,
      {
        cart_id: null,
        product_id: product.id,
        quantity,
        unit_price: unitPrice,
        subtotal: unitPrice * quantity,
        product,
      },
    ];
  }

  const updatedCart = recalculateGuestCart(items);

  saveGuestCart(updatedCart);

  return updatedCart;
};

export const updateGuestCartItem = (
  productId: number,
  quantity: number
): GuestCart => {
  const cart = getGuestCart();

  const items = cart.items
    .map((item: GuestCartItem) =>
      item.product_id === productId
        ? { ...item, quantity }
        : item
    )
    .filter(
      (item: GuestCartItem) => item.quantity > 0
    );

  const updatedCart = recalculateGuestCart(items);

  saveGuestCart(updatedCart);

  return updatedCart;
};

export const removeGuestCartItem = (
  productId: number
): GuestCart => {
  const cart = getGuestCart();

  const items = cart.items.filter(
    (item: GuestCartItem) =>
      item.product_id !== productId
  );

  const updatedCart = recalculateGuestCart(items);

  saveGuestCart(updatedCart);

  return updatedCart;
};

export const emptyGuestCart = (): GuestCart => {
  const cart = createEmptyGuestCart();

  saveGuestCart(cart);

  return cart;
};
