<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\GameLog;
use App\Models\UserMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class MemberController extends Controller
{
    // ── সদস্য হোম ──
    public function index()
    {
        $user         = auth()->user();
        $unreadMails  = UserMail::where('user_id', $user->id)->where('is_read', false)->count();
        $totalBet     = $user->total_bet;
        $totalWin     = $user->total_win;
        $profitLoss   = $totalWin - $totalBet;

        return view('pages.member', compact('user', 'unreadMails', 'totalBet', 'totalWin', 'profitLoss'));
    }

    // ── রেকর্ড পেজ ──
    public function records(string $type)
    {
        $user  = auth()->user();
        $title = match($type) {
            'bet'     => '🎲 বাজি রেকর্ড',
            'rebate'  => '💰 রিবেট রেকর্ড',
            'deposit' => '📥 জমা রেকর্ড',
            'withdraw'=> '📤 উত্তোলন রেকর্ড',
            'pnl'     => '📊 লাভ এবং লস',
            default   => '📋 রেকর্ড',
        };

        if ($type === 'bet' || $type === 'pnl') {
            $records = GameLog::where('user_id', $user->id)
                ->latest()->paginate(20);
        } elseif ($type === 'rebate') {
            $records = Transaction::where('user_id', $user->id)
                ->where('type', 'rebate')
                ->latest()->paginate(20);
        } else {
            $records = Transaction::where('user_id', $user->id)
                ->where('type', $type)
                ->latest()->paginate(20);
        }

        return view('pages.records', compact('user', 'title', 'records', 'type'));
    }

    // ── মেইল ──
    public function mail()
    {
        $user  = auth()->user();
        $mails = UserMail::where('user_id', $user->id)->latest()->get();
        return view('pages.mail', compact('user', 'mails'));
    }

    public function mailDetail(int $id)
    {
        $user = auth()->user();
        $mail = UserMail::where('user_id', $user->id)->findOrFail($id);
        $mail->update(['is_read' => true]);
        return view('pages.mail-detail', compact('user', 'mail'));
    }

    // ── পাসওয়ার্ড পরিবর্তন ──
    public function changePassword(Request $request)
    {
        $request->validate([
            'old_password' => 'required',
            'new_password' => 'required|min:6|confirmed',
        ]);

        $user = auth()->user();

        if (!Hash::check($request->old_password, $user->password)) {
            return response()->json(['success' => false, 'message' => '❌ পুরনো পাসওয়ার্ড ভুল!'], 400);
        }

        $user->update(['password' => Hash::make($request->new_password)]);

        return response()->json(['success' => true, 'message' => '✅ পাসওয়ার্ড পরিবর্তন হয়েছে!']);
    }

    // ── ব্যালেন্স API ──
    public function balance()
    {
        $user = auth()->user();
        return response()->json([
            'balance'   => number_format($user->balance, 2),
            'vip_level' => $user->vip_level,
            'vip_label' => $user->vip_label,
        ]);
    }
}
