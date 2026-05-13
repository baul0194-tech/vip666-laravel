<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Global middleware — সব request-এ চলবে
        $middleware->append(\App\Http\Middleware\SecurityHeaders::class);
        $middleware->append(\App\Http\Middleware\SuspiciousActivity::class);

        // Named middleware aliases
        $middleware->alias([
            'rate.auth'          => \App\Http\Middleware\RateLimitAuth::class,
            'session.secure'     => \App\Http\Middleware\SessionSecurity::class,
            'withdrawal.verified'=> \App\Http\Middleware\WithdrawalVerified::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // JSON response for API / AJAX requests
        $exceptions->render(function (\Illuminate\Auth\AuthenticationException $e, $request) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'success' => false,
                    'message' => 'লগইন প্রয়োজন।',
                    'expired' => true,
                ], 401);
            }
        });

        $exceptions->render(function (\Illuminate\Validation\ValidationException $e, $request) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => collect($e->errors())->flatten()->first(),
                    'errors'  => $e->errors(),
                ], 422);
            }
        });

        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\HttpException $e, $request) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage() ?: 'অনুরোধ প্রক্রিয়া করা যায়নি।',
                ], $e->getStatusCode());
            }
        });
    })->create();
