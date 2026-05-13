<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

/**
 * WithdrawalVerified
 * ──────────────────
 * উত্তোলনের আগে ৩-স্তরীয় যাচাই নিশ্চিত করে:
 *   স্তর ১ — OTP যাচাই (SMS/Email)
 *   স্তর ২ — লেনদেন PIN যাচাই
 *   স্তর ৩ — ৩০ মিনিটের মধ্যে পুনরায় confirm
 */
class WithdrawalVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $userId = auth()->id();

        // উত্তোলন session key চেক
        $verifyKey = "withdraw_verified:{$userId}";
        $verified  = Cache::get($verifyKey);

        if (!$verified) {
            return response()->json([
                'success'       => false,
                'message'       => 'উত্তোলনের জন্য যাচাই প্রয়োজন।',
                'requires_step' => 1,
                'redirect'      => '/withdrawal/verify/start',
            ], 403);
        }

        // যাচাই timestamp চেক (৩০ মিনিট)
        if ((time() - ($verified['verified_at'] ?? 0)) > 1800) {
            Cache::forget($verifyKey);
            return response()->json([
                'success'       => false,
                'message'       => 'যাচাইয়ের মেয়াদ শেষ। আবার যাচাই করুন।',
                'requires_step' => 1,
                'redirect'      => '/withdrawal/verify/start',
            ], 403);
        }

        // সব স্তর সম্পন্ন হয়েছে কিনা
        $completedSteps = $verified['steps'] ?? [];
        if (!in_array(1, $completedSteps) || !in_array(2, $completedSteps)) {
            $nextStep = in_array(1, $completedSteps) ? 2 : 1;
            return response()->json([
                'success'       => false,
                'message'       => "যাচাইয়ের ধাপ {$nextStep} সম্পন্ন করুন।",
                'requires_step' => $nextStep,
                'redirect'      => "/withdrawal/verify/step/{$nextStep}",
            ], 403);
        }

        return $next($request);
    }
}
