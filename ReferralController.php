<?php

namespace App\Http\Controllers;

use App\Models\User;

class ReferralController extends Controller
{
    public function index()
    {
        $user     = auth()->user();
        $referrals = User::where('referred_by', $user->referral_code)->count();
        $earned    = $referrals * 100;
        return view('pages.referral', compact('user', 'referrals', 'earned'));
    }
}
