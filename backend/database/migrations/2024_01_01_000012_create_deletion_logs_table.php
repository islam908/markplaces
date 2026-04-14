<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deletion_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained();
            $table->string('product_title');
            $table->decimal('product_price', 12, 2);
            $table->foreignId('seller_id')->constrained('users');
            $table->string('seller_name');
            $table->enum('reason', ['sold_lomaj', 'sold_external', 'changed_mind', 'other']);
            $table->boolean('commission_paid')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deletion_logs');
    }
};
