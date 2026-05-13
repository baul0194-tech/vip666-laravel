<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserMail;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ডেমো ইউজার
        $user = User::create([
            'phone'         => '01800000001',
            'password'      => Hash::make('password123'),
            'balance'       => 1000.00,
            'vip_level'     => 1,
            'referral_code' => strtoupper(Str::random(8)),
        ]);

        // স্বাগত মেইল
        UserMail::insert([
            ['user_id'=>$user->id,'title'=>'🎁 VIP 666 তে স্বাগতম!','body'=>'আপনার অ্যাকাউন্টে ৳১০০০ বোনাস যোগ হয়েছে।','is_read'=>false,'created_at'=>now(),'updated_at'=>now()],
            ['user_id'=>$user->id,'title'=>'💰 রিবেট যোগ হয়েছে','body'=>'আপনার অ্যাকাউন্টে ৳৫.৫০ রিবেট যোগ হয়েছে।','is_read'=>true,'created_at'=>now()->subDay(),'updated_at'=>now()->subDay()],
            ['user_id'=>$user->id,'title'=>'🎰 নতুন গেম এসেছে','body'=>'অন্দর বাহার, ব্ল্যাকজ্যাক সহ ১০+ নতুন গেম!','is_read'=>true,'created_at'=>now()->subDays(2),'updated_at'=>now()->subDays(2)],
        ]);
    }
}
