<?php

namespace App\Services;

use App\Models\EmailVerification;
use App\Mail\OtpMail;
use Illuminate\Support\Facades\Mail;

class OtpService
{
    /**
     * Generate and send OTP to the given email.
     */
    public function sendOtp(string $email): void
    {
        // Invalidate any previous codes for this email
        EmailVerification::where('email', $email)
            ->whereNull('verified_at')
            ->delete();

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        EmailVerification::create([
            'email' => $email,
            'code' => $code,
            'expires_at' => now()->addMinutes(10),
        ]);

        // Send the OTP email
        Mail::to($email)->send(new OtpMail($code));
    }

    /**
     * Verify OTP for the given email.
     * Returns true if valid, false otherwise.
     */
    public function verifyOtp(string $email, string $code): bool
    {
        $verification = EmailVerification::where('email', $email)
            ->where('code', $code)
            ->whereNull('verified_at')
            ->latest()
            ->first();

        if (!$verification) {
            return false;
        }

        if ($verification->isExpired()) {
            $verification->delete();
            return false;
        }

        $verification->update(['verified_at' => now()]);

        return true;
    }

    /**
     * Check if an email has been verified (within the last 30 minutes).
     */
    public function isEmailVerified(string $email): bool
    {
        return EmailVerification::where('email', $email)
            ->whereNotNull('verified_at')
            ->where('verified_at', '>=', now()->subMinutes(30))
            ->exists();
    }
}
