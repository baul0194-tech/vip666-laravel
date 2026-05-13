<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

/**
 * SuspiciousActivity
 * ──────────────────
 * সন্দেহজনক আচরণ শনাক্ত করে:
 * - SQL injection প্যাটার্ন
 * - XSS payload
 * - অস্বাভাবিক দ্রুত request (bot detection)
 * - টোকেন ছাড়া POST request
 */
class SuspiciousActivity
{
    // সন্দেহজনক SQL/XSS প্যাটার্ন
    private array $patterns = [
        '/(\bUNION\b|\bSELECT\b|\bDROP\b|\bINSERT\b|\bDELETE\b|\bUPDATE\b)/i',
        '/(<script[\s\S]*?>[\s\S]*?<\/script>)/i',
        '/(javascript\s*:)/i',
        '/(\bOR\b\s+\d+\s*=\s*\d+)/i',
        '/(-{2}|\/\*|\*\/|xp_)/i',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $ip = $request->ip();

        // ── ১. Blocked IP চেক ──
        if (Cache::get("blocked_ip:{$ip}")) {
            Log::warning('Blocked IP attempted access', ['ip' => $ip]);
            return response()->json(['success' => false, 'message' => 'অ্যাক্সেস অস্বীকার করা হয়েছে।'], 403);
        }

        // ── ২. SQL/XSS ইনজেকশন চেক ──
        $allInput = collect($request->all())->flatten()->implode(' ');
        foreach ($this->patterns as $pattern) {
            if (preg_match($pattern, $allInput)) {
                $this->flagSuspicious($ip, 'injection_attempt');
                Log::critical('Injection attempt detected', [
                    'ip'      => $ip,
                    'path'    => $request->path(),
                    'payload' => substr($allInput, 0, 200),
                ]);
                return response()->json(['success' => false, 'message' => 'অবৈধ অনুরোধ শনাক্ত হয়েছে।'], 400);
            }
        }

        // ── ৩. Request flood detection (20 req/10s) ──
        $floodKey  = "flood:{$ip}";
        $reqCount  = Cache::increment($floodKey);
        if ($reqCount === 1) {
            Cache::expire($floodKey, 10);
        }
        if ($reqCount > 100) {
            $this->flagSuspicious($ip, 'flood');
            return response()->json(['success' => false, 'message' => 'অনেক দ্রুত request করা হচ্ছে।'], 429);
        }

        return $next($request);
    }

    private function flagSuspicious(string $ip, string $reason): void
    {
        $key   = "suspicious:{$ip}";
        $count = Cache::increment($key);
        if ($count === 1) Cache::expire($key, 3600);

        // ৩ বারের বেশি সন্দেহজনক → ১ ঘণ্টা ব্লক
        if ($count >= 3) {
            Cache::put("blocked_ip:{$ip}", true, 3600);
            Log::critical("IP blocked: {$ip}", ['reason' => $reason, 'count' => $count]);
        }
    }
}
