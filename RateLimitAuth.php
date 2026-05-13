<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Cache\RateLimiter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

/**
 * RateLimitAuth
 * ─────────────
 * লগইন/রেজিস্টার endpoint-এ brute-force আক্রমণ আটকায়।
 * IP + phone কম্বিনেশন ব্যবহার করে।
 */
class RateLimitAuth
{
    public function __construct(private RateLimiter $limiter) {}

    public function handle(Request $request, Closure $next, int $maxAttempts = 5, int $decaySeconds = 300): Response
    {
        // IP + phone দিয়ে unique key বানাও
        $key = 'auth:' . sha1($request->ip() . '|' . $request->input('phone', ''));

        if ($this->limiter->tooManyAttempts($key, $maxAttempts)) {
            $seconds = $this->limiter->availableIn($key);

            Log::warning('Rate limit hit', [
                'ip'    => $request->ip(),
                'phone' => $request->input('phone'),
                'route' => $request->path(),
            ]);

            return response()->json([
                'success' => false,
                'message' => "অনেক বেশি চেষ্টা করা হয়েছে। {$seconds} সেকেন্ড পর আবার চেষ্টা করুন।",
                'retry_after' => $seconds,
            ], 429);
        }

        $response = $next($request);

        // সফল হলে counter রিসেট, ব্যর্থ হলে বাড়াও
        if ($response->getStatusCode() < 400) {
            $this->limiter->clear($key);
        } else {
            $this->limiter->hit($key, $decaySeconds);
        }

        return $response;
    }
}
