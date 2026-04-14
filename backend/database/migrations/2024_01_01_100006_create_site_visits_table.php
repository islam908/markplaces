<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->date('visit_date');
            $table->timestamp('created_at')->useCurrent();

            // One row per user per day
            $table->unique(['user_id', 'visit_date'], 'site_visits_user_day');
            // One row per IP per day (for guests)
            $table->index(['ip_address', 'visit_date'], 'site_visits_ip_day');
            // Fast date range queries
            $table->index('visit_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_visits');
    }
};
