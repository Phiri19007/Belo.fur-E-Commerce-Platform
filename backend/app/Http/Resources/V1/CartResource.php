<?php

namespace App\Http\Resources\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $items = $this->items;

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,

            'items' => $items->map(function ($item) {
                $product = $item->product;

                $unitPrice = (float) (
                    $product->sale_price ?? $product->price
                );

                return [
                    'id' => $item->id,
                    'cart_id' => $item->cart_id,
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,

                    'unit_price' => $unitPrice,

                    'subtotal' => round(
                        $unitPrice * $item->quantity,
                        2
                    ),

                    'product' => [
                        'id' => $product->id,
                        'name' => $product->name,
                        'slug' => $product->slug,
                        'sku' => $product->sku,

                        // Product image
                        'image' => $product->image,

                        'price' => (float) $product->price,

                        'sale_price' => $product->sale_price !== null
                            ? (float) $product->sale_price
                            : null,

                        'stock_quantity' => $product->stock_quantity,
                    ],
                ];
            }),

            'total_items' => $items->sum('quantity'),

            'subtotal' => round(
                $items->sum(function ($item) {
                    $product = $item->product;

                    $price = $product->sale_price
                        ?? $product->price;

                    return $price * $item->quantity;
                }),
                2
            ),

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}