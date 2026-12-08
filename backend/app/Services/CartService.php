<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartService
{
    /**
     * Get or create a user's cart.
     */
    public function getOrCreateCart(int $userId): Cart
    {
        return Cart::firstOrCreate([
            'user_id' => $userId,
        ]);
    }

    /**
     * Get user's cart with products.
     */
    public function getCart(int $userId): Cart
    {
        $cart = $this->getOrCreateCart($userId);

        return $cart->load('items.product');
    }

    /**
     * Add product to cart.
     */
    public function addItem(
        int $userId,
        int $productId,
        int $quantity
    ): Cart {

        return DB::transaction(function () use (
            $userId,
            $productId,
            $quantity
        ) {

            $cart = $this->getOrCreateCart($userId);

            $product = Product::whereKey($productId)
                ->lockForUpdate()
                ->firstOrFail();

            $this->validateProduct($product, $quantity);

            $cartItem = CartItem::where('cart_id', $cart->id)
                ->where('product_id', $productId)
                ->first();

            $newQuantity = $quantity + ($cartItem?->quantity ?? 0);

            if ($newQuantity > $product->stock_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => [
                        'Requested quantity exceeds available stock.'
                    ],
                ]);
            }

            CartItem::updateOrCreate(
                [
                    'cart_id' => $cart->id,
                    'product_id' => $productId,
                ],
                [
                    'quantity' => $newQuantity,
                ]
            );

            return $cart->load('items.product');
        });
    }

    /**
     * Update cart item quantity.
     */
    public function updateItem(
        int $userId,
        int $productId,
        int $quantity
    ): Cart {

        return DB::transaction(function () use (
            $userId,
            $productId,
            $quantity
        ) {

            $cart = Cart::where('user_id', $userId)
                ->firstOrFail();

            $product = Product::whereKey($productId)
                ->lockForUpdate()
                ->firstOrFail();

            $this->validateProduct($product, $quantity);

            $cartItem = CartItem::where('cart_id', $cart->id)
                ->where('product_id', $productId)
                ->firstOrFail();

            $cartItem->update([
                'quantity' => $quantity,
            ]);

            return $cart->load('items.product');
        });
    }

    /**
     * Remove product from cart.
     */
    public function removeItem(
        int $userId,
        int $productId
    ): Cart {

        $cart = Cart::where('user_id', $userId)
            ->firstOrFail();

        $deleted = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $productId)
            ->delete();

        if (!$deleted) {
            throw ValidationException::withMessages([
                'product_id' => ['Product not found in cart.'],
            ]);
        }

        return $cart->load('items.product');
    }

    /**
     * Clear cart.
     */
    public function clearCart(int $userId): Cart
    {
        $cart = $this->getOrCreateCart($userId);

        $cart->items()->delete();

        return $cart->load('items.product');
    }

    /**
     * Validate product availability and stock.
     */
    private function validateProduct(
        Product $product,
        int $quantity
    ): void {

        if (!$product->is_active) {
            throw ValidationException::withMessages([
                'product_id' => ['This product is unavailable.'],
            ]);
        }

        if ($product->stock_quantity < $quantity) {
            throw ValidationException::withMessages([
                'quantity' => ['Insufficient stock available.'],
            ]);
        }
    }
}
