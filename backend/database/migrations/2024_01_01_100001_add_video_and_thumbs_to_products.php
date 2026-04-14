<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add video file path to products (alongside existing video_url)
        Schema::table('products', function (Blueprint $table) {
            $table->string('video_path')->nullable()->after('video_url');
        });

        // Add thumbnail path to product_images
        Schema::table('product_images', function (Blueprint $table) {
            $table->string('thumb_path')->nullable()->after('path');
            $table->unsignedInteger('file_size')->nullable()->after('thumb_path');
            $table->string('mime_type', 50)->nullable()->after('file_size');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('video_path');
        });

        Schema::table('product_images', function (Blueprint $table) {
            $table->dropColumn(['thumb_path', 'file_size', 'mime_type']);
        });
    }
};
