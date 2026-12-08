<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class ProductService
{
    /**
     * Get products with filtering and pagination.
     */
    public function getProducts(array $filters = []): LengthAwarePaginator
    {
        $query = Product::query()
            ->with('category');

        // Public catalog shows active products only
        if (!($filters['include_inactive'] ?? false)) {
            $query->where('is_active', true);
        }

        // Search by product name, SKU or description
        if (!empty($filters['search'])) {
            $search = $filters['search'];

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by category
        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        // Filter by minimum price
        if (isset($filters['min_price'])) {
            $query->whereRaw(
                'COALESCE(sale_price, price) >= ?',
                [$filters['min_price']]
            );
        }

        // Filter by maximum price
        if (isset($filters['max_price'])) {
            $query->whereRaw(
                'COALESCE(sale_price, price) <= ?',
                [$filters['max_price']]
            );
        }

        // Quick ship products
        if (isset($filters['is_quick_ship'])) {
            $query->where(
                'is_quick_ship',
                $filters['is_quick_ship']
            );
        }

        // Sorting
        $sort = $filters['sort'] ?? 'latest';

        switch ($sort) {
            case 'price_low':
                $query->orderByRaw(
                    'COALESCE(sale_price, price) ASC'
                );
                break;

            case 'price_high':
                $query->orderByRaw(
                    'COALESCE(sale_price, price) DESC'
                );
                break;

            case 'name':
                $query->orderBy('name');
                break;

            default:
                $query->latest();
                break;
        }

        $perPage = min(
            max((int) ($filters['per_page'] ?? 12), 1),
            50
        );

        return $query->paginate($perPage);
    }

    /**
     * Get a single product.
     */
    public function getProduct(int $id): Product
    {
        return Product::with('category')
            ->where('is_active', true)
            ->findOrFail($id);
    }

    /**
     * Create a product.
     */
    public function createProduct(array $data): Product
    {
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        return Product::create($data)->load('category');
    }

    /**
     * Update a product.
     */
public function updateProduct(
    Product $product,
    array $data
): Product {

    if (isset($data['name']) && !isset($data['slug'])) {
        $data['slug'] = Str::slug($data['name']);
    }

    $product->update($data);

    return $product->load('category');
}
    /**
     * Delete a product.
     */
    public function deleteProduct(Product $product): void
    {
        $product->delete();
    }
}