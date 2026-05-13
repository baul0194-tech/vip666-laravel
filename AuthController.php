<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\UserMail;
use App\Services\FraudDetectionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    private const MAX_FAILED_LOGINS = 5;
    private const LOCK_DURATION     = 1800;

    public function __construct(private FraudDetectionService $fraudService) {}

    public function login(Request $request)
    {
        $request->validate([
            'phone'    => 'required|string|max:20',
            'password' => 'required|string|max:100',
        ]);

        $ip    = $request->ip();
        $phone = $request->phone;

        $ipKey = "login_ip:{$ip}";
        if (Cache::get($ipKey, 0) >= 10) {
            return response()->json(['success' => false, 'message' => 'এই IP থেকে অনেক বেশি চেষ্টা হয়েছে। ৩০ মিনিট অপেক্ষা করুন।'], 429);
        }

        $user = User::where('phone', $phone)->first();

        if (!$user) {
            Cache::increment($ipKey);
            if (Cache::ttl($ipKey) < 0) Cache::expire($ipKey, self::LOCK_DURATION);
            return response()->json(['success' => false, 'message' => 'ফোন নম্বর বা পাসওয়ার্ড ভুল।'], 401);
        }

        if ($user->is_locked) {
            if ($user->locked_until && now()->lt($user->locked_until)) {
                $remaining = now()->diffInMinutes($user->locked_until);
                return response()->json(['success' => false, 'message' => "অ্যাকাউন্ট লক আছে। {$remaining} মিনিট পর চেষ্টা করুন।"], 423);
            }
            $user->update(['is_locked' => false, 'failed_logins' => 0, 'locked_until' => null]);
        }

        if (!Hash::check($request->password, $user->password)) {
            $failedCount = $user->failed_logins + 1;
            $updates = ['failed_logins' => $failedCount];
            if ($failedCount >= self::MAX_FAILED_LOGINS) {
                $updates += ['is_locked' => true, 'locked_until' => now()->addSeconds(self::LOCK_DURATION)];
            }
            $user->update($updates);
            Cache::increment($ipKey);
            if (Cache::ttl($ipKey) < 0) Cache::expire($ipKey, self::LOCK_DURATION);
            $remaining = max(0, self::MAX_FAILED_LOGINS - $failedCount);
            $msg = $failedCount >= self::MAX_FAILED_LOGINS
                ? 'অনেক ভুল চেষ্টা। অ্যাকাউন্ট ৩০ মিনিট লক হয়েছে।'
                : "ভুল পাসওয়ার্ড। আর {$remaining} বার চেষ্টা করতে পারবেন।";
            return response()->json(['success' => false, 'message' => $msg], 401);
        }

        $user->update(['failed_logins' => 0, 'is_locked' => false, 'locked_until' => null, 'last_login_ip' => $ip, 'last_login_at' => now()]);
        $request->session()->regenerate();
        Auth::login($user, (bool) $request->remember);
        $this->fraudService->recordLoginIp($user->id, $ip);
        Cache::forget($ipKey);

        return response()->json([
            'success' => true,
            'user' => ['phone' => $user->display_phone, 'balance' => number_format($user->balance, 2), 'vip_level' => $user->vip_level, 'vip_label' => $user->vip_label],
        ]);
    }

    public function register(Request $request)
    {
        $request->validate([
            'phone'    => ['required','string','max:20','unique:users,phone','regex:/^01[3-9]\d{8}$/'],
            'password' => ['required','string','min:6','max:100','confirmed'],
        ], ['phone.regex' => 'বৈধ বাংলাদেশি নম্বর দিন (01XXXXXXXXX)।']);

        $ip = $request->ip();
        $regKey = "reg_ip:{$ip}";
        if (Cache::get($regKey, 0) >= 3) {
            return response()->json(['success' => false, 'message' => 'এই IP থেকে অনেক বেশি রেজিস্ট্রেশন হয়েছে।'], 429);
        }

        $user = DB::transaction(function () use ($request) {
            $u = User::create(['phone' => $request->phone, 'password' => Hash::make($request->password), 'balance' => 200.00, 'vip_level' => 0, 'referral_code' => strtoupper(Str::random(8)), 'referred_by' => $request->referral_code ?? null]);
            UserMail::create(['user_id' => $u->id, 'title' => '🎁 VIP 666 তে স্বাগতম!', 'body' => 'আপনার অ্যাকাউন্টে ৳200 বোনাস দেওয়া হয়েছে।']);
            return $u;
        });

        Cache::increment($regKey);
        if (Cache::ttl($regKey) < 0) Cache::expire($regKey, 3600);
        $request->session()->regenerate();
        Auth::login($user, true);
        $this->fraudService->recordLoginIp($user->id, $ip);

        return response()->json(['success' => true, 'user' => ['phone' => $user->display_phone, 'balance' => number_format($user->balance, 2)]]);
    }

    public function logout(Request $request)
    {
        $userId = Auth::id();
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        if ($userId) Cache::forget("withdraw_verified:{$userId}");
        return response()->json(['success' => true]);
    }
}
