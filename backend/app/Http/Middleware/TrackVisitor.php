<?php

namespace App\Http\Middleware;

use App\Models\SiteVisit;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TrackVisitor
{
    /**
     * Record one unique site visit per visitor per day.
     * Uses userId for authenticated visitors or IP for guests.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Only track successful GET requests (page loads / API reads)
        if ($request->isMethod('GET') && $response->isSuccessful()) {
            try {
                $userId = auth('sanctum')->id();
                $ip = $request->ip();
                SiteVisit::record($userId, $ip);
            } catch (\Throwable $e) {
                // Never break the request for tracking failures
            }
        }

        return $response;
    }
}
