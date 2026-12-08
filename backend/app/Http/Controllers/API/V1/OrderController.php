<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PlaceOrderRequest;
use App\Http\Resources\V1\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    protected OrderService $orderService;

    public function __construct(OrderService $orderService)
    {
        $this->orderService = $orderService;
    }

    /**
     * Place a new order.
     */
    public function store(PlaceOrderRequest $request)
    {
        $order = $this->orderService->placeOrder(
            $request->user()->id,
            $request->validated()
        );

        return (new OrderResource($order))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Get authenticated user's orders.
     */
    public function index(Request $request)
    {
        $orders = $this->orderService->getUserOrders(
            $request->user()->id
        );

        return OrderResource::collection($orders);
    }

    /**
     * Get a specific customer's order.
     */
    public function show(Request $request, int $order)
    {
        $order = $this->orderService->getUserOrder(
            $request->user()->id,
            $order
        );

        return new OrderResource($order);
    }

/**
 * Cancel customer's own order.
 */
public function cancel(Request $request, int $order)
{
    $cancelledOrder = $this->orderService->cancelOrder(
        $order,
        $request->user()->id
    );

    return response()->json([
        'message' => 'Order cancelled successfully.',
        'data' => new OrderResource($cancelledOrder),
    ]);
}

    /**
     * Get all orders for admin dashboard.
     */
    public function adminIndex(Request $request)
    {
        $orders = $this->orderService->getAllOrders();

        return OrderResource::collection($orders);
    }

    /**
     * Update order status.
     */
    public function updateStatus(Request $request, int $order)
    {
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'pending',
                    'processing',
                    'shipped',
                    'delivered',
                    'cancelled',
                ]),
            ],
        ]);

        $updatedOrder = $this->orderService->updateStatus(
            $order,
            $validated['status']
        );

        return response()->json([
            'message' => 'Order status updated successfully.',
            'data' => new OrderResource($updatedOrder),
        ]);
    }
}
