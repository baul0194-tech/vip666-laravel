<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    // ── জমা পেজ ──
    public function depositPage()
    {
        $user = auth()->user();
        $history = Transaction::where('user_id', $user->id)
            ->whereIn('type', ['deposit'])
            ->latest()->take(10)->get();
        return view('pages.deposit', compact('user', 'history'));
    }

    // ── উত্তোলন পেজ ──
    public function withdrawPage()
    {
        $user = auth()->user();
        $history = Transaction::where('user_id', $user->id)
            ->whereIn('type', ['withdraw'])
            ->latest()->take(10)->get();
        return view('pages.withdraw', compact('user', 'history'));
    }

    // ── জমা রিকোয়েস্ট ──
    public function deposit(Request $request)
    {
        $request->validate([
            'amount'  => 'required|numeric|min:100|max:100000',
            'method'  => 'required|in:bkash,nagad,rocket,upay',
            'trx_id'  => 'required|string|max:50',
        ]);

        $user   = auth()->user();
        $amount = (float) $request->amount;

        Transaction::create([
            'user_id'        => $user->id,
            'type'           => 'deposit',
            'amount'         => $amount,
            'before_balance' => $user->balance,
            'after_balance'  => $user->balance,
            'status'         => 'pending',
            'note'           => strtoupper($request->method),
            'ref'            => $request->trx_id,
        ]);

        return response()->json([
            'success' => true,
            'message' => '✅ জমার অনুরোধ পাঠানো হয়েছে! অনুমোদনের পর ব্যালেন্সে যোগ হবে।',
        ]);
    }

    // ── উত্তোলন রিকোয়েস্ট ──
    public function withdraw(Request $request)
    {
        $request->validate([
            'amount'  => 'required|numeric|min:200|max:100000',
            'method'  => 'required|in:bkash,nagad,rocket,upay',
            'account' => 'required|string|max:20',
        ]);

        $user   = auth()->user();
        $amount = (float) $request->amount;

        if ($user->balance < $amount) {
            return response()->json([
                'success' => false,
                'message' => '❌ ব্যালেন্স কম! উত্তোলন করা যাবে না।',
            ], 400);
        }

        DB::transaction(function () use ($user, $amount, $request) {
            $before          = $user->balance;
            $user->balance  -= $amount;
            $user->save();

            Transaction::create([
                'user_id'        => $user->id,
                'type'           => 'withdraw',
                'amount'         => $amount,
                'before_balance' => $before,
                'after_balance'  => $user->balance,
                'status'         => 'pending',
                'note'           => strtoupper($request->method) . ' - ' . $request->account,
            ]);
        });

        $user->refresh();

        return response()->json([
            'success' => true,
            'balance' => number_format($user->balance, 2),
            'message' => '✅ উত্তোলনের অনুরোধ পাঠানো হয়েছে!',
        ]);
    }
}
