<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use App\Services\FileUploadService;
use App\Services\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private AuthService $authService,
        private FileUploadService $fileUpload,
        private OtpService $otpService,
    )
    {
    }

    /**
     * POST /api/v1/auth/send-otp
     * Send OTP to email for verification before registration.
     */
    public function sendOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
        ], [
            'email.required' => 'البريد الإلكتروني مطلوب',
            'email.email' => 'صيغة البريد الإلكتروني غير صحيحة',
        ]);

        // Check if email is already registered
        if (\App\Models\User::where('email', $validated['email'])->exists()) {
            return $this->error('البريد الإلكتروني مستخدم بالفعل', 422);
        }

        $this->otpService->sendOtp($validated['email']);

        return $this->success(null, 'تم إرسال رمز التحقق إلى بريدك الإلكتروني');
    }

    /**
     * POST /api/v1/auth/verify-otp
     * Verify OTP code.
     */
    public function verifyOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'code' => ['required', 'string', 'size:6'],
        ], [
            'code.required' => 'رمز التحقق مطلوب',
            'code.size' => 'رمز التحقق يجب أن يكون 6 أرقام',
        ]);

        $verified = $this->otpService->verifyOtp($validated['email'], $validated['code']);

        if (!$verified) {
            return $this->error('رمز التحقق غير صحيح أو منتهي الصلاحية', 422);
        }

        return $this->success(null, 'تم التحقق من البريد الإلكتروني بنجاح');
    }

    /**
     * POST /api/v1/auth/register
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        // Verify that the email has been verified via OTP
        if (!$this->otpService->isEmailVerified($request->email)) {
            return $this->error('يرجى التحقق من البريد الإلكتروني أولاً', 422);
        }

        $result = $this->authService->register($request->validated());

        return $this->created([
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
        ], 'تم التسجيل بنجاح');
    }

    /**
     * POST /api/v1/auth/login
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $result = $this->authService->login($request->validated());

        if (!$result) {
            return $this->error('بيانات الدخول غير صحيحة', 401);
        }

        if (isset($result['banned'])) {
            return $this->forbidden('حسابك محظور. تواصل مع الإدارة.');
        }

        return $this->success([
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
        ], 'تم تسجيل الدخول بنجاح');
    }

    /**
     * POST /api/v1/auth/logout
     */
    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user());

        return $this->success(null, 'تم تسجيل الخروج');
    }

    /**
     * GET /api/v1/auth/me
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('roles');

        return $this->success(new UserResource($user));
    }

    /**
     * PUT /api/v1/auth/profile
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'username' => ['sometimes', 'string', 'max:50', 'alpha_dash', 'unique:users,username,' . $request->user()->id],
            'phone' => ['nullable', 'string', 'max:20'],
            'avatar' => ['nullable', 'image', 'max:' . FileUploadService::AVATAR_MAX_KB],
        ]);

        // Handle avatar upload via FileUploadService
        if ($request->hasFile('avatar')) {
            $oldAvatar = $request->user()->avatar;
            $validated['avatar'] = $this->fileUpload->uploadAvatar(
                $request->file('avatar'),
                $oldAvatar,
            );
        }

        $user = $this->authService->updateProfile($request->user(), $validated);

        return $this->success(new UserResource($user), 'تم تحديث البيانات');
    }

    /**
     * PUT /api/v1/auth/password
     */
    public function changePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
                'regex:/[a-z]/',
                'regex:/[A-Z]/',
                'regex:/[0-9]/',
            ],
        ], [
            'password.min' => 'كلمة المرور يجب أن تكون 8 أحرف على الأقل',
            'password.confirmed' => 'تأكيد كلمة المرور غير متطابق',
            'password.regex' => 'كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم على الأقل',
        ]);

        $changed = $this->authService->changePassword(
            $request->user(),
            $validated['current_password'],
            $validated['password']
        );

        if (!$changed) {
            return $this->error('كلمة المرور الحالية غير صحيحة', 422);
        }

        return $this->success(null, 'تم تغيير كلمة المرور');
    }
}
