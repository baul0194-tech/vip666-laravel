<?php

namespace App\Http\Controllers;

use App\Models\FraudLog;
use App\Models\LoginLog;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * AdminController
 * ───────────────
 * Fraud review ও security dashboard।
 * /admin/* routes (basic auth protected)
 */
class AdminController extends Controller
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            // Simple token auth for admin (env থেকে)
            $token = $request->header('X-Admin-Token') ?? $request->query('token');
            if ($token !== config('app.admin_token', env('ADMIN_TOKEN', 'change-me-in-env'))) {
                return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
            }
            return $next($request);
        });
    }

    // ── Dashboard stats ──
    public function dashboard()
    {
        return response()->json([
            'total_users'      => User::count(),
            'locked_users'     => User::where('is_locked', true)->count(),
            'today_deposits'   => Transaction::where('type','deposit')->whereDate('created_at',today())->sum('amount'),
            'today_withdrawals'=> Transaction::where('type','withdraw')->whereDate('created_at',today())->sum('amount'),
            'fraud_blocked'    => FraudLog::where('action','block')->whereDate('created_at',today())->count(),
            'fraud_review'     => FraudLog::where('action','review')->whereDate('created_at',today())->count(),
            'failed_logins'    => LoginLog::where('status','failed')->whereDate('created_at',today())->count(),
        ]);
    }

    // ── Fraud logs ──
    public function fraudLogs(Request $request)
    {
        $logs = FraudLog::with('user:id,phone')
            ->when($request->action, fn($q) => $q->where('action', $request->action))
            ->latest()
            ->paginate(20);

        return response()->json($logs);
    }

    // ── Login logs ──
    public function loginLogs(Request $request)
    {
        $logs = LoginLog::with('user:id,phone')
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->ip,     fn($q) => $q->where('ip', $request->ip))
            ->latest()
            ->paginate(20);

        return response()->json($logs);
    }

    // ── User unlock ──
    public function unlockUser(int $id)
    {
        $user = User::findOrFail($id);
        $user->update([
            'is_locked'     => false,
            'failed_logins' => 0,
            'locked_until'  => null,
        ]);
        Cache::forget("account_locked:{$id}");
        return response()->json(['success' => true, 'message' => "User #{$id} unlocked."]);
    }

    // ── IP block/unblock ──
    public function blockIp(Request $request)
    {
        $request->validate(['ip' => 'required|ip', 'hours' => 'integer|min:1|max:720']);
        $hours = $request->hours ?? 24;
        Cache::put("blocked_ip:{$request->ip}", true, $hours * 3600);
        return response()->json(['success' => true, 'message' => "{$request->ip} blocked for {$hours}h."]);
    }

    public function unblockIp(Request $request)
    {
        $request->validate(['ip' => 'required|ip']);
        Cache::forget("blocked_ip:{$request->ip}");
        Cache::forget("suspicious:{$request->ip}");
        return response()->json(['success' => true, 'message' => "{$request->ip} unblocked."]);
    }

    // ── Pending withdrawals ──
    public function pendingWithdrawals()
    {
        $txns = Transaction::with('user:id,phone,balance')
            ->where('type', 'withdraw')
            ->where('status', 'pending')
            ->latest()
            ->get();

        return response()->json($txns);
    }

    // ── Approve withdrawal ──
    public function approveWithdrawal(int $id)
    {
        $tx = Transaction::findOrFail($id);
        if ($tx->type !== 'withdraw' || $tx->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Invalid transaction.'], 400);
        }
        $tx->update(['status' => 'approved']);
        return response()->json(['success' => true, 'message' => "Withdrawal #{$id} approved."]);
    }

    // ── Reject withdrawal (refund) ──
    public function rejectWithdrawal(int $id)
    {
        $tx = Transaction::with('user')->findOrFail($id);
        if ($tx->type !== 'withdraw' || $tx->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Invalid transaction.'], 400);
        }

        DB::transaction(function () use ($tx) {
            $tx->update(['status' => 'rejected']);
            // refund ব্যালেন্স
            $user = $tx->user;
            $user->balance += $tx->amount;
            $user->save();

            Transaction::create([
                'user_id'        => $user->id,
                'type'           => 'bonus',
                'amount'         => $tx->amount,
                'before_balance' => $user->balance - $tx->amount,
                'after_balance'  => $user->balance,
                'status'         => 'completed',
                'note'           => 'Withdrawal refund #' . $tx->id,
            ]);
        });

        return response()->json(['success' => true, 'message' => "Withdrawal #{$id} rejected & refunded."]);
    }

    // ── Approve deposit ──
    public function approveDeposit(int $id)
    {
        $tx = Transaction::with('user')->findOrFail($id);
        if ($tx->type !== 'deposit' || $tx->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Invalid.'], 400);
        }

        DB::transaction(function () use ($tx) {
            $user = $tx->user;
            $before = $user->balance;
            $user->balance += $tx->amount;
            $user->save();

            $tx->update([
                'status'         => 'approved',
                'before_balance' => $before,
                'after_balance'  => $user->balance,
            ]);
        });

        return response()->json(['success' => true, 'message' => "Deposit #{$id} approved."]);
    }
}
