<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AdminCustomerController extends Controller
{
    public function index(): JsonResponse
    {
        $customers = User::withCount('orders')
            ->withSum('orders as total_spent', 'total')
            ->latest()
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'location' => $user->location ?? 'Malawi',
                    'orders_count' => $user->orders_count,
                    'total_spent' => number_format($user->total_spent ?? 0, 2, '.', ''),
                    'created_at' => $user->created_at->toIso8601String(),
                ];
            });

        return response()->json(['data' => $customers]);
    }
}