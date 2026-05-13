<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'phone','password','balance','vip_level',
        'total_bet','total_win','referral_code','referred_by',
        'withdraw_pin','is_locked','is_verified',
        'last_login_ip','last_login_at','failed_logins','locked_until',
    ];

    protected $hidden   = ['password','remember_token','withdraw_pin'];

    protected $casts = [
        'balance'       => 'decimal:2',
        'total_bet'     => 'decimal:2',
        'total_win'     => 'decimal:2',
        'vip_level'     => 'integer',
        'is_locked'     => 'boolean',
        'is_verified'   => 'boolean',
        'failed_logins' => 'integer',
        'last_login_at' => 'datetime',
        'locked_until'  => 'datetime',
    ];

    public function transactions() { return $this->hasMany(Transaction::class)->latest(); }
    public function gameLogs()     { return $this->hasMany(GameLog::class)->latest(); }
    public function mails()        { return $this->hasMany(UserMail::class)->latest(); }
    public function fraudLogs()    { return $this->hasMany(FraudLog::class)->latest(); }

    public function getDisplayPhoneAttribute(): string
    {
        $p = $this->phone;
        return strlen($p) >= 6 ? substr($p,0,3).'***'.substr($p,-3) : $p;
    }

    public function getVipLabelAttribute(): string
    {
        return ['নন-ভিআইপি','VIP1','VIP2','VIP3','VIP4','VIP5'][$this->vip_level] ?? 'VIP';
    }

    public function getPinSetupAttribute(): bool
    {
        return !empty($this->withdraw_pin);
    }

    public function getIsActivelyLockedAttribute(): bool
    {
        return $this->is_locked && $this->locked_until && now()->lt($this->locked_until);
    }
}
