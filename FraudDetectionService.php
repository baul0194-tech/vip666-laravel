<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\User;
use App\Models\FraudLog;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * FraudDetectionService
 * ─────────────────────
 * প্রতিটি উত্তোলন request-এ fraud score গণনা করে।
 * Score 0–100; threshold ≥ 60 → ব্লক, 40–59 → manual review।
 *
 * সংকেত (signals):
 *  - নতুন অ্যাকাউন্ট (৪৮ ঘণ্টার কম)         → +25
 *  - কোনো deposit নেই                         → +30
 *  - Deposit < Withdraw amount                 → +20
 *  - ২৪ ঘণ্টায় একাধিক withdrawal attempt     → +15 each
 *  - IP অনেক অ্যাকাউন্টে ব্যবহৃত             → +20
 *  - ব্যালেন্স শুধু বোনাস থেকে এসেছে         → +15
 *  - শেষ bet পুরনো (>7 দিন)                   → +10
 *  - ভিন্ন IP থেকে login → withdraw           → +15
 */
class FraudDetectionService
{
    private const BLOCK_THRESHOLD  = 60;
    private const REVIEW_THRESHOLD = 40;

    public function evaluate(User $user, float $amount, string $ip): array
    {
        $score   = 0;
        $signals = [];

        // ── সংকেত ১: নতুন অ্যাকাউন্ট ──
        $ageHours = $user->created_at->diffInHours(now());
        if ($ageHours < 48) {
            $score += 25;
            $signals[] = ['code' => 'new_account', 'msg' => "অ্যাকাউন্ট মাত্র {$ageHours} ঘণ্টা পুরনো", 'weight' => 25];
        }

        // ── সংকেত ২: কোনো deposit নেই ──
        $depositTotal = Transaction::where('user_id', $user->id)
            ->where('type', 'deposit')
            ->where('status', 'approved')
            ->sum('amount');

        if ($depositTotal == 0) {
            $score += 30;
            $signals[] = ['code' => 'no_deposit', 'msg' => 'কোনো approved deposit নেই', 'weight' => 30];
        } elseif ($depositTotal < $amount) {
            $score += 20;
            $signals[] = ['code' => 'withdraw_exceeds_deposit', 'msg' => "উত্তোলন (৳{$amount}) > জমা (৳{$depositTotal})", 'weight' => 20];
        }

        // ── সংকেত ৩: ২৪ ঘণ্টায় একাধিক attempt ──
        $recentAttempts = Transaction::where('user_id', $user->id)
            ->where('type', 'withdraw')
            ->where('created_at', '>=', now()->subHours(24))
            ->count();

        if ($recentAttempts >= 3) {
            $extraScore = min(30, ($recentAttempts - 2) * 15);
            $score += $extraScore;
            $signals[] = ['code' => 'multiple_withdrawals', 'msg' => "২৪ ঘণ্টায় {$recentAttempts}টি উত্তোলন attempt", 'weight' => $extraScore];
        }

        // ── সংকেত ৪: একই IP থেকে একাধিক অ্যাকাউন্ট ──
        $ipAccountKey   = "ip_accounts:{$ip}";
        $accountsFromIp = Cache::get($ipAccountKey, []);
        if (!in_array($user->id, $accountsFromIp)) {
            $accountsFromIp[] = $user->id;
            Cache::put($ipAccountKey, $accountsFromIp, 86400);
        }
        if (count($accountsFromIp) >= 3) {
            $score += 20;
            $signals[] = ['code' => 'shared_ip', 'msg' => "এই IP থেকে " . count($accountsFromIp) . "টি অ্যাকাউন্ট", 'weight' => 20];
        }

        // ── সংকেত ৫: শুধু বোনাস ব্যালেন্স ──
        $bonusTotal = Transaction::where('user_id', $user->id)
            ->where('type', 'bonus')
            ->sum('amount');

        if ($depositTotal == 0 && $bonusTotal > 0) {
            $score += 15;
            $signals[] = ['code' => 'bonus_only', 'msg' => 'শুধুমাত্র বোনাস দিয়ে উত্তোলনের চেষ্টা', 'weight' => 15];
        }

        // ── সংকেত ৬: শেষ bet অনেক পুরনো ──
        $lastBet = Transaction::where('user_id', $user->id)
            ->where('type', 'bet')
            ->latest()
            ->first();

        if (!$lastBet || $lastBet->created_at->diffInDays(now()) > 7) {
            $score += 10;
            $signals[] = ['code' => 'no_recent_bet', 'msg' => 'সাম্প্রতিক কোনো বেট নেই (>7 দিন)', 'weight' => 10];
        }

        // ── সংকেত ৭: লগইন IP ≠ উত্তোলন IP ──
        $loginIpKey = "last_login_ip:{$user->id}";
        $loginIp    = Cache::get($loginIpKey);
        if ($loginIp && $loginIp !== $ip) {
            $score += 15;
            $signals[] = ['code' => 'ip_mismatch', 'msg' => 'লগইন IP ও উত্তোলন IP ভিন্ন', 'weight' => 15];
        }

        $score  = min(100, $score);
        $action = match (true) {
            $score >= self::BLOCK_THRESHOLD  => 'block',
            $score >= self::REVIEW_THRESHOLD => 'review',
            default                          => 'allow',
        };

        // লগ করো
        Log::channel('fraud')->info('Fraud evaluation', [
            'user_id' => $user->id,
            'amount'  => $amount,
            'ip'      => $ip,
            'score'   => $score,
            'action'  => $action,
            'signals' => array_column($signals, 'code'),
        ]);

        // DB-তে সেভ করো (FraudLog model)
        try {
            FraudLog::create([
                'user_id' => $user->id,
                'ip'      => $ip,
                'score'   => $score,
                'action'  => $action,
                'signals' => json_encode($signals),
                'amount'  => $amount,
            ]);
        } catch (\Throwable $e) {
            // FraudLog table না থাকলেও চলবে
        }

        return compact('score', 'action', 'signals');
    }

    /** লগইনের সময় IP সংরক্ষণ করো */
    public function recordLoginIp(int $userId, string $ip): void
    {
        Cache::put("last_login_ip:{$userId}", $ip, 86400);
    }

    /** ব্যবহারকারীকে ম্যানুয়াল review-তে রাখো */
    public function flagForReview(int $userId, string $reason): void
    {
        Cache::put("review_flag:{$userId}", ['reason' => $reason, 'at' => now()->toDateTimeString()], 86400 * 3);
        Log::warning("User flagged for review: {$userId}", ['reason' => $reason]);
    }
}
