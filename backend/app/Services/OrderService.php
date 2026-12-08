<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    /**
     * Place a new order.
     */
    public function placeOrder(int $userId, array $data): Order
    {
        return DB::transaction(function () use ($userId, $data) {

            $cart = Cart::where('user_id', $userId)
                ->with('items.product')
                ->lockForUpdate()
                ->first();

            if (!$cart || $cart->items->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Your shopping cart is empty.',
                ]);
            }

            $subtotal = 0;

            foreach ($cart->items as $item) {

                $product = $item->product;

                if (!$product) {
                    throw ValidationException::withMessages([
                        'cart' => 'A product in your cart is no longer available.',
                    ]);
                }

                $subtotal += $product->price * $item->quantity;
            }

            // Server-side calculations
            $shippingCost = 0;
            $discount = 0;

            $total = $subtotal + $shippingCost - $discount;

            // Create order
            $order = Order::create([
                'user_id' => $userId,

                'order_number' => 'ORD-' . strtoupper(Str::random(10)),

                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'customer_phone' => $data['customer_phone'],

                'shipping_address' => $data['shipping_address'],
                'shipping_address_2' => $data['shipping_address_2'] ?? null,
                'shipping_city' => $data['shipping_city'],
                'shipping_state' => $data['shipping_state'] ?? null,
                'shipping_postal_code' => $data['shipping_postal_code'] ?? null,
                'shipping_country' => $data['shipping_country'],

                'subtotal' => $subtotal,
                'discount' => $discount,
                'shipping_cost' => $shippingCost,
                'total' => $total,

                'status' => 'pending',
                'payment_status' => 'pending',

                'notes' => $data['notes'] ?? null,
            ]);

            // Save order items
            foreach ($cart->items as $item) {

                $product = $item->product;

                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price' => $product->price,
                    'quantity' => $item->quantity,
                    'subtotal' => $product->price * $item->quantity,
                ]);
            }

            // Clear cart
            $cart->items()->delete();

            return $order->load('items');
        });
    }

    /**
     * Get authenticated user's orders.
     */
    public function getUserOrders(int $userId)
    {
        return Order::where('user_id', $userId)
            ->with('items')
            ->latest()
            ->paginate(10);
    }

    /**
     * Get a specific customer's order.
     */
    public function getUserOrder(int $userId, int $orderId): Order
    {
        return Order::where('user_id', $userId)
            ->with('items')
            ->findOrFail($orderId);
    }

    /**
     * Cancel an order.
     *
     * Customers can only cancel their own orders.
     * Administrators can cancel any eligible order.
     */
    public function cancelOrder(
        int $orderId,
        ?int $userId = null
    ): Order {

        return DB::transaction(function () use ($orderId, $userId) {

            $query = Order::query();

            // Restrict customers to their own orders.
            if ($userId !== null) {
                $query->where('user_id', $userId);
            }

            $order = $query
                ->lockForUpdate()
                ->findOrFail($orderId);

            // Only pending and processing orders can be cancelled.
            if (!in_array($order->status, ['pending', 'processing'], true)) {
                throw ValidationException::withMessages([
                    'status' => [
                        'This order cannot be cancelled because its current status is '
                        . $order->status . '.',
                    ],
                ]);
            }

            // Update order status
            $order->update([
                'status' => 'cancelled',
            ]);

            return $order->load('items');
        });
    }
}
