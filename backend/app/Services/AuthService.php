<?php

namespace App\Services;

use App\Models\User;
use App\Mail\WelcomeMail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;

class AuthService
{
    public function __construct(
        private NotificationService $notificationService,
    ) {}

    /**
     * Register a new user.
     */
    public function register(array $data): array
    {
        $user = User::create([
            'name' => $data['name'],
            'username' => $data['username'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'phone' => $data['phone'] ?? null,
        ]);

        $user->assignRole('customer');

        // Send welcome email
        try {
            Mail::to($user->email)->send(new WelcomeMail($user));
        } catch (\Throwable $e) {
            \Log::warning('Failed to send welcome email: ' . $e->getMessage());
        }

        // Notify all admins about new user registration
        try {
            $admins = User::role('admin')->get();
            foreach ($admins as $admin) {
                $this->notificationService->sendToUser(
                    $admin->id,
                    'مستخدم جديد 👤',
                    "سجّل {$user->name} ({$user->email}) حساباً جديداً في المنصة",
                    $user->id,
                    'new_user',
                    $user->id
                );
            }
        } catch (\Throwable $e) {
            \Log::warning('Failed to notify admins about new user: ' . $e->getMessage());
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return [
            'user' => $user->load('roles'),
            'token' => $token,
        ];
    }

    /**
     * Login a user.
     */
    public function login(array $credentials): ?array
    {
        $loginField = filter_var($credentials['login'], FILTER_VALIDATE_EMAIL)
            ? 'email'
            : 'username';

        $user = User::where($loginField, $credentials['login'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return null;
        }

        if ($user->is_banned) {
            return ['banned' => true];
        }

        $user->update(['last_login_at' => now()]);

        $token = $user->createToken('auth-token')->plainTextToken;

        return [
            'user' => $user->load('roles'),
            'token' => $token,
        ];
    }

    /**
     * Logout (revoke current token).
     */
    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }

    /**
     * Update user profile.
     */
    public function updateProfile(User $user, array $data): User
    {
        $fillable = ['name', 'username', 'phone', 'avatar'];

        $filtered = array_intersect_key($data, array_flip($fillable));

        $user->update($filtered);

        return $user->fresh()->load('roles');
    }

    /**
     * Change password.
     */
    public function changePassword(User $user, string $currentPassword, string $newPassword): bool
    {
        if (!Hash::check($currentPassword, $user->password)) {
            return false;
        }

        $user->update(['password' => Hash::make($newPassword)]);

        return true;
    }
}
