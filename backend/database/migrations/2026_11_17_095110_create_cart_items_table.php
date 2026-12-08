<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();

            // Cart relationship
            $table->foreignId('cart_id')
                ->constrained('carts')
                ->cascadeOnDelete();

            // Product relationship
            $table->foreignId('product_id')
                ->constrained('products')
                ->restrictOnDelete();

            // Product quantity
            $table->unsignedInteger('quantity')->default(1);

            $table->timestamps();

            // Prevent duplicate products in the same cart
            $table->unique(['cart_id', 'product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cart_items');
    }
};