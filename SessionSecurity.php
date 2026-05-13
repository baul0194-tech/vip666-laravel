<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

/**
 * SessionSecurity
 * ───────────────
 * Session fixation ও hijacking থেকে রক্ষা করে।
 * - প্রতিটি login-এ session regenerate হয়
 * - IP ও User-Agent পরিবর্তন হলে logout
 * - Idle timeout (30 মিনিট)
 */
class SessionSecurity
{
    private const IDLE_TIMEOUT   = 1800; // 30 মিনিট
    private const SESSION_IP_KEY = '_sec_ip';
    private const SESSION_UA_KEY = '_sec_ua';
    private const SESSION_AT_KEY = '_sec_at';

    public function handle(Request $request, Closure $next): Response
    {
        if (!Auth::check()) {
            return $next($request);
        }

        $session = $request->session();
        $now     = time();

        // ── ১. Idle timeout ──
        $lastActive = $session->get(self::SESSION_AT_KEY, $now);
        if (($now - $lastActive) > self::IDLE_TIMEOUT) {
            Auth::logout();
            $session->invalidate();
            $session->regenerateToken();
            Log::info('Session expired (idle)', ['user_id' => Auth::id()]);
            return response()->json(['success' => false, 'message' => 'সেশন মেয়াদ শেষ হয়েছে। আবার লগইন করুন।', 'expired' => true], 401);
        }

        // ── ২. IP পরিবর্তন চেক ──
        $storedIp = $session->get(self::SESSION_IP_KEY);
        if ($storedIp && $storedIp !== $request->ip()) {
            Auth::logout();
            $session->invalidate();
            Log::warning('Session IP mismatch — possible hijack', [
                'user_id'     => Auth::id(),
                'stored_ip'   => $storedIp,
                'current_ip'  => $request->ip(),
            ]);
            return response()->json(['success' => false, 'message' => 'নিরাপত্তা কারণে লগআউট হয়েছে।', 'expired' => true], 401);
        }

        // ── ৩. User-Agent পরিবর্তন চেক ──
        $storedUa = $session->get(self::SESSION_UA_KEY);
        $currentUa = substr($request->userAgent() ?? '', 0, 200);
        if ($storedUa && $storedUa !== $currentUa) {
            Auth::logout();
            $session->invalidate();
            Log::warning('Session UA mismatch', ['user_id' => Auth::id()]);
            return response()->json(['success' => false, 'message' => 'নিরাপত্তা কারণে লগআউট হয়েছে।', 'expired' => true], 401);
        }

        // ── ৪. Session data আপডেট ──
        $session->put(self::SESSION_IP_KEY, $request->ip());
        $session->put(self::SESSION_UA_KEY, $currentUa);
        $session->put(self::SESSION_AT_KEY, $now);

        return $next($request);
    }
}
