<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\V1\ProductResource;
use App\Models\Product;
use App\Models\Category;
use App\Services\ProductService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function __construct(
        protected ProductService $productService
    ) {}

    /**
     * Get all products.
     */
public function index(Request $request): AnonymousResourceCollection
{
    $filters = $request->validate([
        'search' => ['sometimes', 'string', 'max:255'],
        'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
        'min_price' => ['sometimes', 'numeric', 'min:0'],
        'max_price' => ['sometimes', 'numeric', 'min:0', 'gte:min_price'],
        'is_quick_ship' => ['sometimes', 'boolean'],
        'sort' => ['sometimes', 'in:latest,price_low,price_high,name'],
        'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
    ]);

    // Only administrators can request inactive products
    $filters['include_inactive'] =
        $request->user()?->isAdmin() ?? false;

    $products = $this->productService->getProducts($filters);

    return ProductResource::collection($products);
}

    /**
     * Get a single product.
     */
    public function show(int $product): ProductResource
    {
        $result = $this->productService->getProduct($product);

        return new ProductResource($result);
    }

    /**
     * Create a product.
     */

public function store(StoreProductRequest $request): JsonResponse
{
    $validated = $request->validated();

    // Find category using its name
    $category = Category::where(
        'name',
        $validated['category']
    )->first();

    if (!$category) {
        return response()->json([
            'message' => 'Selected category does not exist.',
        ], 422);
    }

    // Assign category ID internally
    $validated['category_id'] = $category->id;

    // Remove category name before database insertion
    unset($validated['category']);

    // Generate unique slug
    $slug = Str::slug($validated['name']);
    $originalSlug = $slug;
    $counter = 1;

    while (Product::where('slug', $slug)->exists()) {
        $slug = $originalSlug . '-' . $counter++;
    }

    $validated['slug'] = $slug;

    // Set default product status
    $validated['is_active'] = $validated['is_active'] ?? true;
    $validated['is_featured'] = $validated['is_featured'] ?? false;
    $validated['is_quick_ship'] = $validated['is_quick_ship'] ?? false;

    // Create product
    $product = Product::create($validated);

    return response()->json([
        'message' => 'Product created successfully.',
        'data' => new ProductResource(
            $product->load('category')
        ),
    ], 201);
}


    /**
     * Update a product.
     */
    public function update(
        UpdateProductRequest $request,
        Product $product
    ): JsonResponse {

        $updatedProduct = $this->productService->updateProduct(
            $product,
            $request->validated()
        );

        return response()->json([
            'message' => 'Product updated successfully.',
            'data' => new ProductResource($updatedProduct),
        ]);
    }

    /**
     * Delete a product.
     */
    public function destroy(Request $request, Product $product): JsonResponse
    {
        abort_unless($request->user()?->isAdmin(), 403);

        $this->productService->deleteProduct($product);

        return response()->json([
            'message' => 'Product deleted successfully.',
        ]);
    }
}
