<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('phone', 20)->unique();
            $table->string('password');
            $table->decimal('balance', 12, 2)->default(200.00);
            $table->unsignedTinyInteger('vip_level')->default(0);
            $table->decimal('total_bet', 14, 2)->default(0);
            $table->decimal('total_win', 14, 2)->default(0);
            $table->string('referral_code', 12)->unique()->nullable();
            $table->string('referred_by', 12)->nullable();
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
