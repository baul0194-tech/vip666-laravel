<?php

namespace App\Providers;

use App\Services\FraudDetectionService;
use App\Services\OtpService;
use Illuminate\Support\ServiceProvider;
use Illuminate\Pagination\Paginator;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // সার্ভিসগুলো singleton হিসেবে বাঁধো
        $this->app->singleton(FraudDetectionService::class);
        $this->app->singleton(OtpService::class);
    }

    public function boot(): void
    {
        // Tailwind-style pagination
        Paginator::useBootstrapFive();
    }
}
