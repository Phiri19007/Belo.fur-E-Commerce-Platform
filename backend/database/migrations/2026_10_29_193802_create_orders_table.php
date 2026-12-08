
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            // Every order belongs to a registered customer
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            // Unique order reference
            $table->string('order_number')->unique();

            // Customer information saved at checkout
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone');

            // Shipping address
            $table->string('shipping_address');
            $table->string('shipping_address_2')->nullable();
            $table->string('shipping_city');
            $table->string('shipping_state')->nullable();
            $table->string('shipping_postal_code')->nullable();
            $table->string('shipping_country');

            // Order totals in MWK
            $table->decimal('subtotal', 12, 2);
            $table->decimal('discount', 12, 2)->default(0);
            $table->decimal('shipping_cost', 12, 2)->default(0);
            $table->decimal('total', 12, 2);

            // Order fulfillment status
            $table->string('status')->default('pending');

            // Overall payment status
            $table->string('payment_status')->default('pending');

            // Optional customer notes
            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index('status');
            $table->index('payment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
