<?php
// 2024_01_01_000005_add_security_fields_to_users.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('withdraw_pin')->nullable()->after('balance');
            $table->boolean('is_locked')->default(false)->after('withdraw_pin');
            $table->boolean('is_verified')->default(false)->after('is_locked');
            $table->string('last_login_ip', 45)->nullable()->after('is_verified');
            $table->timestamp('last_login_at')->nullable()->after('last_login_ip');
            $table->unsignedTinyInteger('failed_logins')->default(0)->after('last_login_at');
            $table->timestamp('locked_until')->nullable()->after('failed_logins');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['withdraw_pin','is_locked','is_verified','last_login_ip','last_login_at','failed_logins','locked_until']);
        });
    }
};
