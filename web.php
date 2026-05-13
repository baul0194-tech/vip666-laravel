<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\GameController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\PromotionController;
use App\Http\Controllers\ReferralController;
use App\Http\Controllers\WithdrawalVerificationController;
use App\Http\Controllers\AdminController;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\SuspiciousActivity;
use App\Http\Middleware\SessionSecurity;
use App\Http\Middleware\RateLimitAuth;
use App\Http\Middleware\WithdrawalVerified;

Route::middleware([SecurityHeaders::class, SuspiciousActivity::class])->group(function () {

    Route::get('/', [HomeController::class, 'index'])->name('home');

    Route::middleware(RateLimitAuth::class.':5,300')->group(function () {
        Route::post('/login',    [AuthController::class, 'login'])->name('auth.login');
        Route::post('/register', [AuthController::class, 'register'])->name('auth.register');
    });
    Route::post('/logout', [AuthController::class, 'logout'])->name('auth.logout');

    Route::middleware(['auth', SessionSecurity::class])->group(function () {

        Route::get('/game/{id}',       [GameController::class, 'show'])->name('game.show');
        Route::post('/game/{id}/spin', [GameController::class, 'spin'])->name('game.spin');

        Route::get('/payment/deposit',  [PaymentController::class, 'depositPage'])->name('payment.deposit');
        Route::post('/payment/deposit', [PaymentController::class, 'deposit'])->name('payment.deposit.store');
        Route::get('/payment/withdraw', [PaymentController::class, 'withdrawPage'])->name('payment.withdraw');

        Route::prefix('withdrawal')->name('withdrawal.')->group(function () {
            Route::get('/verify/start',   [WithdrawalVerificationController::class, 'start'])->name('verify.start');
            Route::post('/verify/step/1', [WithdrawalVerificationController::class, 'verifyStep1'])->name('verify.step1');
            Route::post('/verify/step/2', [WithdrawalVerificationController::class, 'verifyStep2'])->name('verify.step2');
            Route::post('/pin/setup',     [WithdrawalVerificationController::class, 'setupPin'])->name('pin.setup');
            Route::middleware(WithdrawalVerified::class)
                ->post('/confirm', [WithdrawalVerificationController::class, 'confirm'])
                ->name('confirm');
        });

        Route::get('/member',                  [MemberController::class, 'index'])->name('member.index');
        Route::get('/member/records/{type}',   [MemberController::class, 'records'])->name('member.records');
        Route::get('/member/mail',             [MemberController::class, 'mail'])->name('member.mail');
        Route::get('/member/mail/{id}',        [MemberController::class, 'mailDetail'])->name('member.mail.detail');
        Route::post('/member/change-password', [MemberController::class, 'changePassword'])->name('member.password');
        Route::get('/promotion',               [PromotionController::class, 'index'])->name('promotion.index');
        Route::get('/referral',                [ReferralController::class, 'index'])->name('referral.index');
        Route::get('/api/balance',             [MemberController::class, 'balance'])->name('api.balance');
    });

    // Admin API
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/dashboard',                 [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('/fraud-logs',                [AdminController::class, 'fraudLogs'])->name('fraud.logs');
        Route::get('/login-logs',                [AdminController::class, 'loginLogs'])->name('login.logs');
        Route::get('/withdrawals/pending',       [AdminController::class, 'pendingWithdrawals'])->name('withdrawals.pending');
        Route::post('/withdrawals/{id}/approve', [AdminController::class, 'approveWithdrawal'])->name('withdrawals.approve');
        Route::post('/withdrawals/{id}/reject',  [AdminController::class, 'rejectWithdrawal'])->name('withdrawals.reject');
        Route::post('/deposits/{id}/approve',    [AdminController::class, 'approveDeposit'])->name('deposits.approve');
        Route::post('/users/{id}/unlock',        [AdminController::class, 'unlockUser'])->name('users.unlock');
        Route::post('/ip/block',                 [AdminController::class, 'blockIp'])->name('ip.block');
        Route::post('/ip/unblock',               [AdminController::class, 'unblockIp'])->name('ip.unblock');
    });
});
