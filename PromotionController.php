<?php

namespace App\Http\Controllers;

class PromotionController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        $promotions = [
            ['title' => '🎁 প্রথম ডিপোজিট বোনাস', 'desc'  => 'প্রথমবার টাকা জমা দিলে ১০০% বোনাস পাবেন (সর্বোচ্চ ৳৫০০০)', 'badge' => 'HOT', 'min'   => 200],
            ['title' => '👑 প্রতিদিনের রিবেট',     'desc'  => 'প্রতিদিনের মোট বেটের ০.৮% রিবেট পাবেন', 'badge' => 'DAILY', 'min'  => 100],
            ['title' => '🔗 রেফারেল বোনাস',        'desc'  => 'বন্ধুকে রেফার করলে প্রতিজনের জন্য ৳১০০ পাবেন', 'badge' => 'NEW', 'min'  => 0],
            ['title' => '🎰 সাপ্তাহিক ক্যাশব্যাক', 'desc'  => 'সপ্তাহের লোকসানের ৫% ক্যাশব্যাক পাবেন', 'badge' => 'VIP', 'min'  => 500],
            ['title' => '🏆 VIP আপগ্রেড বোনাস',   'desc'  => 'নতুন VIP লেভেলে উঠলে বিশেষ বোনাস পাবেন', 'badge' => 'VIP', 'min'  => 1000],
        ];
        return view('pages.promotion', compact('user', 'promotions'));
    }
}
