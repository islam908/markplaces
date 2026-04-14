<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class UserService
{
    /**
     * List users with pagination (Admin).
     */
    public function list(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = User::with('roles')->withCount('products');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('username', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if (isset($filters['is_banned'])) {
            $query->where('is_banned', $filters['is_banned']);
        }

        if (!empty($filters['role'])) {
            $query->role($filters['role']);
        }

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

    /**
     * Get user by ID.
     */
    public function find(int $id): ?User
    {
        return User::with('roles')->withCount('products')->find($id);
    }

    /**
     * Ban a user.
     */
    public function ban(User $user): User
    {
        $user->update(['is_banned' => true]);
        // Revoke all tokens
        $user->tokens()->delete();
        return $user->fresh();
    }

    /**
     * Unban a user.
     */
    public function unban(User $user): User
    {
        $user->update(['is_banned' => false]);
        return $user->fresh();
    }

    /**
     * Update user role.
     */
    public function updateRole(User $user, string $role): User
    {
        $user->syncRoles([$role]);
        return $user->fresh()->load('roles');
    }

    /**
     * Get user statistics.
     */
    public function getStats(): array
    {
        return [
            'total_users' => User::count(),
            'active_users' => User::where('is_banned', false)->count(),
            'banned_users' => User::where('is_banned', true)->count(),
            'vendors' => User::role('vendor')->count(),
            'customers' => User::role('customer')->count(),
            'admins' => User::role('admin')->count(),
        ];
    }
}
