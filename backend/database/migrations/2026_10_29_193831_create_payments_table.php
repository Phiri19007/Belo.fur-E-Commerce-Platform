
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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            // Link payment to an order
            $table->foreignId('order_id')
                ->constrained('orders')
                ->restrictOnDelete();

            // PayChangu transaction reference
            $table->string('transaction_id')->nullable()->unique();
            $table->string('tx_ref')->unique();

            // Payment details
            $table->string('provider')->default('paychangu');
            $table->string('payment_method')->default('mobile_money');
            $table->string('mobile_money_operator')->nullable();

            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('MWK');

            // pending, successful, failed, cancelled, etc.
            $table->string('status')->default('pending');

            // Optional provider response details
            $table->text('failure_reason')->nullable();
            $table->json('metadata')->nullable();

            $table->timestamp('paid_at')->nullable();

            $table->timestamps();

            $table->index(['order_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
