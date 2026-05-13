<?php
// 2024_01_01_000006_create_fraud_logs_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('fraud_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('ip', 45);
            $table->unsignedTinyInteger('score')->default(0);
            $table->enum('action', ['allow', 'review', 'block'])->default('allow');
            $table->json('signals')->nullable();
            $table->decimal('amount', 12, 2)->default(0);
            $table->timestamps();

            $table->index(['user_id', 'action']);
            $table->index('ip');
        });

        Schema::create('login_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('phone', 20)->nullable();
            $table->string('ip', 45);
            $table->string('user_agent', 300)->nullable();
            $table->enum('status', ['success', 'failed', 'locked'])->default('failed');
            $table->string('failure_reason', 100)->nullable();
            $table->timestamps();

            $table->index(['ip', 'status']);
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('login_logs');
        Schema::dropIfExists('fraud_logs');
    }
};
