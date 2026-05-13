<?php

namespace App\Http\Controllers;

use App\Services\FraudDetectionService;
use App\Services\OtpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

/**
 * WithdrawalVerificationController
 * ─────────────────────────────────
 * উত্তোলনের ৩-ধাপ যাচাই প্রক্রিয়া পরিচালনা করে।
 *
 * ধাপ ১ — OTP যাচাই (ফোনে পাঠানো ৬-সংখ্যার কোড)
 * ধাপ ২ — লেনদেন PIN যাচাই (৪-সংখ্যার PIN)
 * ধাপ ৩ — Fraud score চেক ও final confirm
 */
class WithdrawalVerificationController extends Controller
{
    public function __construct(
        private OtpService $otpService,
        private FraudDetectionService $fraudService,
    ) {}

    // ═══════════════════════════════════════════
    // GET /withdrawal/verify/start
    // ═══════════════════════════════════════════
    public function start(Request $request)
    {
        $user = auth()->user();

        // OTP পাঠাও
        $otp = $this->otpService->send($user->id, $user->phone);

        // ডেভ: response-এ OTP দেখাও (প্রোডাকশনে মুছুন)
        $devOtp = app()->isLocal() ? $otp : null;

        return response()->json([
            'success'  => true,
            'step'     => 1,
            'message'  => "OTP পাঠানো হয়েছে: {$user->display_phone}",
            'dev_otp'  => $devOtp,
        ]);
    }

    // ═══════════════════════════════════════════
    // POST /withdrawal/verify/step/1  — OTP যাচাই
    // ═══════════════════════════════════════════
    public function verifyStep1(Request $request)
    {
        $request->validate(['otp' => 'required|string|size:6']);

        $user   = auth()->user();
        $result = $this->otpService->verify($user->id, $request->otp);

        if (!$result['success']) {
            return response()->json(['success' => false, 'message' => $result['message']], 400);
        }

        // ধাপ ১ সম্পন্ন — session-এ রাখো
        $this->markStepComplete($user->id, 1);

        return response()->json([
            'success' => true,
            'step'    => 2,
            'message' => '✅ OTP যাচাই সফল। এখন PIN দিন।',
        ]);
    }

    // ═══════════════════════════════════════════
    // POST /withdrawal/verify/step/2  — PIN যাচাই
    // ═══════════════════════════════════════════
    public function verifyStep2(Request $request)
    {
        $request->validate(['pin' => 'required|string|size:4|regex:/^\d{4}$/']);

        $user    = auth()->user();
        $pinKey  = "withdraw_pin:{$user->id}";
        $storedPin = Cache::get($pinKey) ?? $user->withdraw_pin;

        // PIN এখনো সেট না থাকলে → PIN সেট করার নির্দেশ
        if (!$storedPin) {
            return response()->json([
                'success'     => false,
                'message'     => 'লেনদেন PIN সেট করা নেই। প্রথমে PIN সেট করুন।',
                'needs_setup' => true,
            ], 400);
        }

        if (!Hash::check($request->pin, $storedPin)) {
            // ভুল PIN tracking
            $failKey    = "pin_fail:{$user->id}";
            $failCount  = Cache::increment($failKey);
            if ($failCount === 1) Cache::expire($failKey, 900); // 15 মিনিট

            if ($failCount >= 5) {
                // অ্যাকাউন্ট অস্থায়ীভাবে লক
                Cache::put("account_locked:{$user->id}", true, 1800);
                Log::warning("Withdrawal PIN locked: user {$user->id}");
                return response()->json(['success' => false, 'message' => '৫ বার ভুল PIN — অ্যাকাউন্ট ৩০ মিনিট লক হয়েছে।'], 423);
            }

            return response()->json(['success' => false, 'message' => "ভুল PIN। " . (5 - $failCount) . " বার বাকি।"], 400);
        }

        Cache::forget("pin_fail:{$user->id}");

        // ধাপ ২ সম্পন্ন
        $this->markStepComplete($user->id, 2);

        return response()->json([
            'success' => true,
            'step'    => 3,
            'message' => '✅ PIN যাচাই সফল। উত্তোলন confirm করুন।',
        ]);
    }

    // ═══════════════════════════════════════════
    // POST /withdrawal/verify/confirm — Final confirm
    // ═══════════════════════════════════════════
    public function confirm(Request $request)
    {
        $request->validate([
            'amount'  => 'required|numeric|min:200|max:100000',
            'method'  => 'required|in:bkash,nagad,rocket,upay',
            'account' => 'required|string|max:20',
        ]);

        $user   = auth()->user();
        $amount = (float) $request->amount;

        // ── অ্যাকাউন্ট লক চেক ──
        if (Cache::get("account_locked:{$user->id}")) {
            return response()->json(['success' => false, 'message' => 'অ্যাকাউন্ট সাময়িকভাবে লক আছে।'], 423);
        }

        // ── ব্যালেন্স চেক ──
        if ($user->balance < $amount) {
            return response()->json(['success' => false, 'message' => 'ব্যালেন্স কম।'], 400);
        }

        // ── Fraud Detection ──
        $fraud = $this->fraudService->evaluate($user, $amount, $request->ip());

        if ($fraud['action'] === 'block') {
            Log::critical("Withdrawal BLOCKED — fraud", [
                'user_id' => $user->id,
                'amount'  => $amount,
                'score'   => $fraud['score'],
            ]);
            return response()->json([
                'success' => false,
                'message' => '⚠️ নিরাপত্তা কারণে এই উত্তোলন ব্লক করা হয়েছে। সাপোর্টে যোগাযোগ করুন।',
                'fraud_score' => $fraud['score'],
            ], 403);
        }

        if ($fraud['action'] === 'review') {
            $this->fraudService->flagForReview($user->id, 'auto_review_score_' . $fraud['score']);
            // চালিয়ে যাও, কিন্তু manual review-এ রাখো
        }

        // ── সব verification key পরিষ্কার করো ──
        Cache::forget("withdraw_verified:{$user->id}");

        // ── PaymentController-এ route করো ──
        return app(PaymentController::class)->withdraw($request);
    }

    // ═══════════════════════════════════════════
    // POST /withdrawal/pin/setup — PIN সেটআপ
    // ═══════════════════════════════════════════
    public function setupPin(Request $request)
    {
        $request->validate([
            'pin'             => 'required|string|size:4|regex:/^\d{4}$/',
            'pin_confirmation'=> 'required|same:pin',
        ]);

        $user = auth()->user();

        // PIN-এ সহজ patterns আটকাও
        $weakPins = ['1234','4321','0000','1111','2222','3333','4444','5555','6666','7777','8888','9999'];
        if (in_array($request->pin, $weakPins)) {
            return response()->json(['success' => false, 'message' => 'এই PIN খুবই সহজ। ভিন্ন PIN ব্যবহার করুন।'], 400);
        }

        $user->update(['withdraw_pin' => Hash::make($request->pin)]);

        return response()->json(['success' => true, 'message' => '✅ লেনদেন PIN সেট হয়েছে।']);
    }

    // ─── Private Helper ───

    private function markStepComplete(int $userId, int $step): void
    {
        $key  = "withdraw_verified:{$userId}";
        $data = Cache::get($key, ['steps' => [], 'verified_at' => time()]);
        if (!in_array($step, $data['steps'])) {
            $data['steps'][] = $step;
        }
        $data['verified_at'] = time();
        Cache::put($key, $data, 1800); // ৩০ মিনিট
    }
}
