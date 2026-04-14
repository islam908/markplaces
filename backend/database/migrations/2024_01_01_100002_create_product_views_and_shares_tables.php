<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ── Product Views (unique per user or IP) ─────────────
        Schema::create('product_views', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();

            // Unique view per user per product
            $table->unique(['product_id', 'user_id'], 'product_views_user_unique');
            // Index for IP lookups (guests)
            $table->index(['product_id', 'ip_address'], 'product_views_ip_index');
        });

        // ── Product Shares (unique per user or IP) ────────────
        Schema::create('product_shares', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['product_id', 'user_id'], 'product_shares_user_unique');
            $table->index(['product_id', 'ip_address'], 'product_shares_ip_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_shares');
        Schema::dropIfExists('product_views');
    }
};
