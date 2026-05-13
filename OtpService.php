<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * OtpService
 * ──────────
 * উত্তোলন যাচাইয়ের জন্য OTP জেনারেট ও যাচাই করে।
 * প্রোডাকশনে SMS gateway (SSL Wireless / Twilio) সংযুক্ত করুন।
 */
class OtpService
{
    private const OTP_LENGTH  = 6;
    private const OTP_TTL     = 300;  // 5 মিনিট
    private const MAX_ATTEMPTS = 3;

    /**
     * OTP তৈরি ও পাঠানো
     */
    public function send(int $userId, string $phone): string
    {
        // পুরনো OTP মুছো
        Cache::forget("otp:{$userId}");
        Cache::forget("otp_attempts:{$userId}");

        $otp = str_pad((string) random_int(0, 999999), self::OTP_LENGTH, '0', STR_PAD_LEFT);

        Cache::put("otp:{$userId}", [
            'code'       => password_hash($otp, PASSWORD_BCRYPT),
            'phone'      => $phone,
            'created_at' => time(),
        ], self::OTP_TTL);

        // ── SMS পাঠানো (প্রোডাকশনে uncomment করুন) ──
        // $this->sendSms($phone, "VIP 666 উত্তোলন OTP: {$otp} (৫ মিনিট মেয়াদ)");

        // ডেভ মোডে log-এ দেখাও
        Log::info("OTP generated for user {$userId}: {$otp}");

        return $otp; // প্রোডাকশনে এটা return করবেন না
    }

    /**
     * OTP যাচাই করো
     */
    public function verify(int $userId, string $inputOtp): array
    {
        $data = Cache::get("otp:{$userId}");

        if (!$data) {
            return ['success' => false, 'message' => 'OTP মেয়াদ শেষ বা পাঠানো হয়নি।'];
        }

        // Brute-force protection
        $attempts = Cache::increment("otp_attempts:{$userId}");
        if ($attempts === 1) {
            Cache::expire("otp_attempts:{$userId}", self::OTP_TTL);
        }

        if ($attempts > self::MAX_ATTEMPTS) {
            Cache::forget("otp:{$userId}");
            return ['success' => false, 'message' => 'অনেক বার ভুল OTP দেওয়া হয়েছে। নতুন OTP নিন।'];
        }

        // মেয়াদ চেক
        if ((time() - $data['created_at']) > self::OTP_TTL) {
            Cache::forget("otp:{$userId}");
            return ['success' => false, 'message' => 'OTP-র মেয়াদ শেষ হয়েছে।'];
        }

        // কোড মিলানো
        if (!password_verify($inputOtp, $data['code'])) {
            $remaining = self::MAX_ATTEMPTS - $attempts;
            return ['success' => false, 'message' => "ভুল OTP। আরও {$remaining} বার চেষ্টা করতে পারবেন।"];
        }

        Cache::forget("otp:{$userId}");
        Cache::forget("otp_attempts:{$userId}");

        return ['success' => true, 'message' => 'OTP যাচাই সফল।'];
    }

    /**
     * SMS Gateway integration (SSL Wireless / Twilio)
     */
    private function sendSms(string $phone, string $message): void
    {
        // SSL Wireless example:
        // Http::post('https://sms.sslwireless.com/pushapi/dynamic/server.php', [
        //     'api_token' => config('services.ssl_wireless.token'),
        //     'sid'       => config('services.ssl_wireless.sid'),
        //     'msisdn'    => $phone,
        //     'sms'       => $message,
        //     'csmsid'    => uniqid(),
        // ]);
    }
}
