<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_shares', function (Blueprint $table) {
            $table->string('method', 20)->default('link')->after('ip_address');
        });
    }

    public function down(): void
    {
        Schema::table('product_shares', function (Blueprint $table) {
            $table->dropColumn('method');
        });
    }
};
