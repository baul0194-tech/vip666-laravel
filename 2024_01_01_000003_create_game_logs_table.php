<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('game_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('game_id', 50);
            $table->string('game_name', 100);
            $table->string('game_type', 30)->default('slot');
            $table->decimal('bet_amount', 10, 2);
            $table->decimal('win_amount', 10, 2)->default(0);
            $table->enum('result', ['win','lose']);
            $table->decimal('multiplier', 8, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('game_logs');
    }
};
