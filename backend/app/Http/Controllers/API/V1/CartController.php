<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\CartResource;
use App\Models\Cart;
use App\Services\CartService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{
    public function __construct(
        protected CartService $cartService
    ) {}

    /**
     * Get authenticated user's active cart.
     */
    public function index(Request $request): CartResource
    {
        $cart = $this->cartService->getCart(
            $request->user()->id
        );

        return new CartResource($cart);
    }

    /**
     * Get a specific cart by ID.
     *
     * The cart must belong to the authenticated user.
     */
    public function show(
        Request $request,
        int $cart
    ): JsonResponse {

        $cartModel = Cart::with('items.product')
            ->where('user_id', $request->user()->id)
            ->findOrFail($cart);

        return response()->json([
            'success' => true,
            'message' => 'Cart retrieved successfully.',
            'data' => new CartResource($cartModel),
        ]);
    }

    /**
     * Add product to cart.
     */
    public function store(Request $request): CartResource
    {
        $validated = $request->validate([
            'product_id' => [
                'required',
                'integer',
                'exists:products,id'
            ],
            'quantity' => [
                'required',
                'integer',
                'min:1'
            ],
        ]);

        $cart = $this->cartService->addItem(
            $request->user()->id,
            $validated['product_id'],
            $validated['quantity']
        );

        return new CartResource($cart);
    }

    /**
     * Update cart item quantity.
     */
    public function update(
        Request $request,
        int $product
    ): CartResource {

        $validated = $request->validate([
            'quantity' => [
                'required',
                'integer',
                'min:1'
            ],
        ]);

        $cart = $this->cartService->updateItem(
            $request->user()->id,
            $product,
            $validated['quantity']
        );

        return new CartResource($cart);
    }

    /**
     * Remove product from cart.
     */
    public function destroy(
        Request $request,
        int $product
    ): JsonResponse {

        $cart = $this->cartService->removeItem(
            $request->user()->id,
            $product
        );

        return response()->json([
            'success' => true,
            'message' => 'Product removed successfully.',
            'data' => new CartResource($cart),
        ]);
    }

    /**
     * Clear authenticated user's cart.
     */
    public function clear(Request $request): JsonResponse
    {
        $cart = $this->cartService->clearCart(
            $request->user()->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Cart cleared successfully.',
            'data' => new CartResource($cart),
        ]);
    }

    /**
     * Merge guest cart into authenticated user's cart.
     *
     * Existing product quantities are combined.
     */
    public function merge(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array'],
            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                'exists:products,id'
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1'
            ],
        ]);

        $userId = $request->user()->id;

        $cart = DB::transaction(function () use (
            $validated,
            $userId
        ) {

            // Get or create authenticated user's cart.
            $cart = $this->cartService->getCart($userId);

            // Merge guest items into authenticated cart.
            foreach ($validated['items'] as $item) {

                $cart = $this->cartService->addItem(
                    $userId,
                    $item['product_id'],
                    $item['quantity']
                );
            }

            return $cart->fresh('items.product');
        });

        return response()->json([
            'success' => true,
            'message' => 'Guest cart merged successfully.',
            'data' => new CartResource($cart),
        ]);
    }
}
