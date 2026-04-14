<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckBanned
{
    /**
     * Reject banned users from accessing the API.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->is_banned) {
            return response()->json([
                'success' => false,
                'message' => 'حسابك محظور. تواصل مع الإدارة.',
            ], 403);
        }

        return $next($request);
    }
}
