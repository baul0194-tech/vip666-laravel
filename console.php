<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// ── Scheduled Tasks ──
Schedule::call(function () {
    // প্রতি রাত ১২টায় ব্লকড IP পরিষ্কার করো
    \Illuminate\Support\Facades\Cache::flush();
})->daily();
