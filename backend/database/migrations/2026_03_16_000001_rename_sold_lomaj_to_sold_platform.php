<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Update existing data
        DB::table('deletion_logs')->where('reason', 'sold_lomaj')->update(['reason' => 'sold_platform']);

        // Change enum values
        DB::statement("ALTER TABLE deletion_logs MODIFY COLUMN reason ENUM('sold_platform', 'sold_external', 'changed_mind', 'other')");
    }

    public function down(): void
    {
        DB::table('deletion_logs')->where('reason', 'sold_platform')->update(['reason' => 'sold_lomaj']);
        DB::statement("ALTER TABLE deletion_logs MODIFY COLUMN reason ENUM('sold_lomaj', 'sold_external', 'changed_mind', 'other')");
    }
};
