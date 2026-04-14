<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->timestamp('expires_at')->nullable()->after('published_at');
            $table->index('expires_at');
        });

        // Back-fill existing products: expires_at = published_at + 15 days
        DB::statement("
            UPDATE products
            SET expires_at = DATE_ADD(COALESCE(published_at, created_at), INTERVAL 15 DAY)
            WHERE expires_at IS NULL
        ");
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex(['expires_at']);
            $table->dropColumn('expires_at');
        });
    }
};
