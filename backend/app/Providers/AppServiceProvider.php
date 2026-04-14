<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if ($this->app->runningInConsole()) {
            return;
        }

        $this->createAdminUser();
    }

    /**
     * Create default admin user if not exists (local env only).
     */
    private function createAdminUser(): void
    {
        if (!app()->environment('local')) {
            return;
        }

        $email    = env('ADMIN_EMAIL');
        $username = env('ADMIN_USERNAME', 'admin');

        if (!$email) {
            return;
        }

        try {
            DB::connection()->getPdo();

            if (!Schema::hasTable('users')) {
                return;
            }
        } catch (\Throwable $e) {
            return;
        }

        $exists = User::where('email', $email)
            ->orWhere('username', $username)
            ->exists();

        if ($exists) {
            return;
        }

        try {
            $admin = User::create([
                'name'      => env('ADMIN_NAME', 'Admin'),
                'username'  => $username,
                'email'     => $email,
                'password'  => Hash::make(env('ADMIN_PASSWORD')),
                'is_banned' => false,
            ]);

            if (method_exists($admin, 'assignRole')) {
                $admin->assignRole('admin');
            }
        } catch (\Throwable $e) {
            // Silently ignore — admin may already exist
        }
    }
}
