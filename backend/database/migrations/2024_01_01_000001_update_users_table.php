<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->unique()->after('name');
            $table->string('avatar')->nullable()->after('email');
            $table->string('phone')->nullable()->after('avatar');
            $table->boolean('is_banned')->default(false)->after('phone');
            $table->unsignedInteger('commission_paid_count')->default(0)->after('is_banned');
            $table->timestamp('last_login_at')->nullable()->after('commission_paid_count');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'username', 'avatar', 'phone', 'is_banned',
                'commission_paid_count', 'last_login_at',
            ]);
        });
    }
};
