<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Http\Resources\UserResource;

class GoogleAuthController extends Controller
{
    /**
     * POST /api/v1/auth/google
     * Handle Google OAuth login/register from frontend (using Google ID token).
     * Frontend sends the Google user data after Google Sign-In.
     */
    public function handleGoogleAuth(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'google_id' => ['required', 'string'],
            'email' => ['required', 'string', 'email'],
            'name' => ['required', 'string'],
            'avatar' => ['nullable', 'string'],
        ]);

        // Check if user exists by google_id or email
        $user = User::where('google_id', $validated['google_id'])
            ->orWhere('email', $validated['email'])
            ->first();

        if ($user) {
            // Existing user — update google_id if not set
            if (!$user->google_id) {
                $user->update(['google_id' => $validated['google_id']]);
            }

            if ($user->is_banned) {
                return $this->forbidden('حسابك محظور. تواصل مع الإدارة.');
            }

            $user->update(['last_login_at' => now()]);
        } else {
            // New user — create account
            $username = Str::slug($validated['name'], '_') . '_' . Str::random(4);

            // Ensure unique username
            while (User::where('username', $username)->exists()) {
                $username = Str::slug($validated['name'], '_') . '_' . Str::random(4);
            }

            $user = User::create([
                'name' => $validated['name'],
                'username' => $username,
                'email' => $validated['email'],
                'google_id' => $validated['google_id'],
                'password' => Hash::make(Str::random(32)), // Random password for OAuth users
                'avatar' => $validated['avatar'] ?? null,
                'email_verified_at' => now(), // Google-verified email
                'last_login_at' => now(),
            ]);

            $user->assignRole('customer');
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return $this->success([
            'user' => new UserResource($user->load('roles')),
            'token' => $token,
        ], 'تم تسجيل الدخول بنجاح');
    }
}
