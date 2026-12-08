<?php

namespace App\Http\Resources\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,

            // Product information
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'sku' => $this->sku,

            // Image URL
            'image' => $this->image,

            // Pricing
            'price' => (float) $this->price,
            'sale_price' => $this->sale_price !== null
                ? (float) $this->sale_price
                : null,

            // Inventory
            'stock_quantity' => $this->stock_quantity,

            // Product status
            'is_active' => $this->is_active,
            'is_featured' => $this->is_featured,
            'is_quick_ship' => $this->is_quick_ship,

            // Category
            'category' => $this->whenLoaded('category', function () {
                return [
                    'id' => $this->category->id,
                    'name' => $this->category->name,
                    'slug' => $this->category->slug,
                ];
            }),

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
