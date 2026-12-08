<?php

namespace App\Http\Controllers\API\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;

class AdminOrderController extends Controller
{
    protected OrderService $orderService;

    public function __construct(OrderService $orderService)
    {
        $this->orderService = $orderService;
    }

    // Get all orders
    public function index()
    {
        $orders = Order::with(['items', 'user'])
            ->latest()
            ->paginate(10);

        return response()->json($orders);
    }

    // Get single order
    public function show(Order $order)
    {
        $order->load(['items', 'user']);

        return response()->json([
            'data' => $order
        ]);
    }

    // Update order status
    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'in:pending,processing,shipped,delivered,cancelled'
            ],
        ]);

        $order->update([
            'status' => $validated['status']
        ]);

        $order->load(['items', 'user']);

        return response()->json([
            'message' => 'Order status updated successfully',
            'data' => $order
        ]);
    }

    // Cancel any eligible order (Admin only)
    public function cancel(Order $order)
    {
        $cancelledOrder = $this->orderService->cancelOrder(
            $order->id
        );

        return response()->json([
            'message' => 'Order cancelled successfully.',
            'data' => $cancelledOrder
        ]);
    }
}
