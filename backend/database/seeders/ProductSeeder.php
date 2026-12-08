<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'category' => 'Chairs',
                'name' => 'Aaram Kedara Accent Chair',
                'description' => 'A luxurious accent chair featuring organic oak elements and premium bouclé upholstery.',
                'sku' => 'BEL-CHR-001',
                'price' => 450000,
                'sale_price' => 420000,
                'stock_quantity' => 15,
                'image' => 'https://images.unsplash.com/photo-1598300056393-4aac492f4344',
                'is_featured' => true,
                'is_quick_ship' => true,
            ],
            [
                'category' => 'Sofas',
                'name' => 'Modern Cloud Sofa',
                'description' => 'A contemporary sofa designed for comfort and sophisticated living spaces.',
                'sku' => 'BEL-SOF-001',
                'price' => 1250000,
                'sale_price' => null,
                'stock_quantity' => 8,
                'image' => 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc',
                'is_featured' => true,
                'is_quick_ship' => true,
            ],
            [
                'category' => 'Tables',
                'name' => 'Minimalist Oak Coffee Table',
                'description' => 'A minimalist coffee table crafted with elegant oak finishes.',
                'sku' => 'BEL-TBL-001',
                'price' => 350000,
                'sale_price' => 320000,
                'stock_quantity' => 12,
                'image' => 'https://images.unsplash.com/photo-1499933374294-4584851497cc',
                'is_featured' => false,
                'is_quick_ship' => false,
            ],
            [
                'category' => 'Beds',
                'name' => 'Luxury Platform Bed',
                'description' => 'A modern platform bed designed for elegant and comfortable bedrooms.',
                'sku' => 'BEL-BED-001',
                'price' => 980000,
                'sale_price' => null,
                'stock_quantity' => 5,
                'image' => 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85',
                'is_featured' => true,
                'is_quick_ship' => true,
            ],
            [
                'category' => 'Lighting',
                'name' => 'Nordic Pendant Light',
                'description' => 'A sculptural pendant light that brings warmth to contemporary interiors.',
                'sku' => 'BEL-LGT-001',
                'price' => 185000,
                'sale_price' => null,
                'stock_quantity' => 20,
                'image' => 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c',
                'is_featured' => false,
                'is_quick_ship' => false,
            ],
        ];

        foreach ($products as $item) {

            // Find or create category
            $category = Category::firstOrCreate(
                ['slug' => Str::slug($item['category'])],
                [
                    'name' => $item['category'],
                    'description' => $item['category'] . ' furniture collection.',
                ]
            );

            // Create or update product
            Product::updateOrCreate(
                ['sku' => $item['sku']],
                [
                    'category_id' => $category->id,
                    'name' => $item['name'],
                    'slug' => Str::slug($item['name']),
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'sale_price' => $item['sale_price'],
                    'stock_quantity' => $item['stock_quantity'],
                    'image' => $item['image'],
                    'is_featured' => $item['is_featured'],
                    'is_active' => true,
                    'is_quick_ship' => $item['is_quick_ship'],
                ]
            );
        }
    }
}
