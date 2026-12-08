<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function stats(): JsonResponse
    {
        try {
            $totalRevenue = Order::where('payment_status', 'paid')->sum('total');
            $activeOrders = Order::whereIn('status', ['pending', 'processing', 'shipped'])->count();
            $lowStockItems = Product::where('stock_quantity', '<=', 5)->count();
            $newCustomers = User::where('created_at', '>=', now()->subDays(30))->count();

            return response()->json([
                'data' => [
                    'total_revenue' => (float) $totalRevenue,
                    'active_orders' => $activeOrders,
                    'low_stock_items' => $lowStockItems,
                    'new_customers' => $newCustomers,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}