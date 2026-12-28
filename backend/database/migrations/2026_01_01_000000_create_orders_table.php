<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->char('id', 24)->primary();
            $table->string('status')->default('Pending review');
            $table->json('customer');
            $table->json('items');
            $table->decimal('shipping', 10, 2);
            $table->decimal('total', 12, 2);
            $table->timestamps(3);
            $table->index(['created_at', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
