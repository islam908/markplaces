<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create roles
        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $vendor = Role::firstOrCreate(['name' => 'vendor', 'guard_name' => 'web']);
        $customer = Role::firstOrCreate(['name' => 'customer', 'guard_name' => 'web']);

        // Create permissions
        $permissions = [
            // Products
            'products.create',
            'products.update',
            'products.delete',
            'products.feature',

            // Users
            'users.view',
            'users.ban',
            'users.manage-roles',

            // Commissions
            'commissions.review',

            // Complaints
            'complaints.reply',

            // Settings
            'settings.manage',

            // Bank Accounts
            'bank-accounts.manage',

            // Notifications
            'notifications.broadcast',

            // Deletion Logs
            'deletion-logs.view',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // Assign all permissions to admin
        $admin->syncPermissions(Permission::all());

        // Vendor permissions
        $vendor->syncPermissions([
            'products.create',
            'products.update',
            'products.delete',
        ]);

        // Customer permissions (basic)
        $customer->syncPermissions([
            'products.create',
            'products.update',
            'products.delete',
        ]);
    }
}
