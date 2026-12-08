<?php

namespace App\Http\Controllers\API\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        $customers = User::query()
            ->where('role', 'customer')

            // Count all customer orders
            ->withCount('orders')

            // Calculate lifetime spending
            ->withSum([
                'orders as total_spent' => function ($query) {
                    $query->where('payment_status', 'paid');
                }
            ], 'total')

            // Get latest shipping information
            ->with(['orders' => function ($query) {
                $query->latest()
                    ->select([
                        'id',
                        'user_id',
                        'shipping_city',
                        'shipping_state',
                        'shipping_country',
                        'created_at',
                    ]);
            }])

            ->orderByDesc('created_at')
            ->paginate(10);

        $customers->getCollection()->transform(
            function ($customer) {
                $latestOrder = $customer->orders->first();

                return [
                    'id' => $customer->id,
                    'name' => $customer->name,
                    'email' => $customer->email,
                    'email_verified_at' => $customer->email_verified_at,

                    'location' => $latestOrder
                        ? collect([
                            $latestOrder->shipping_city,
                            $latestOrder->shipping_state,
                            $latestOrder->shipping_country,
                        ])->filter()->implode(', ')
                        : 'N/A',

                    'orders_count' => $customer->orders_count,

                    'total_spent' => (float) (
                        $customer->total_spent ?? 0
                    ),

                    'created_at' => $customer->created_at,
                ];
            }
        );

        return response()->json($customers);
    }

    public function verifyEmail(User $customer)
    {
        if ($customer->role !== 'customer') {
            return response()->json([
                'message' => 'Target user is not a customer.',
            ], 422);
        }

        if (! $customer->email_verified_at) {
            $customer->forceFill([
                'email_verified_at' => now(),
            ])->save();
        }

        $latestOrder = $customer->orders()->latest()->first([
            'id',
            'user_id',
            'shipping_city',
            'shipping_state',
            'shipping_country',
            'created_at',
        ]);

        $totalSpent = $customer->orders()
            ->where('payment_status', 'paid')
            ->sum('total');

        return response()->json([
            'message' => 'Customer email verified successfully.',
            'data' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'email' => $customer->email,
                'email_verified_at' => $customer->email_verified_at,
                'location' => $latestOrder
                    ? collect([
                        $latestOrder->shipping_city,
                        $latestOrder->shipping_state,
                        $latestOrder->shipping_country,
                    ])->filter()->implode(', ')
                    : 'N/A',
                'orders_count' => $customer->orders()->count(),
                'total_spent' => (float) $totalSpent,
                'created_at' => $customer->created_at,
            ],
        ]);
    }
}