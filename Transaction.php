<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $fillable = [
        'user_id', 'type', 'amount', 'before_balance',
        'after_balance', 'status', 'note', 'ref',
    ];

    protected $casts = [
        'amount'         => 'decimal:2',
        'before_balance' => 'decimal:2',
        'after_balance'  => 'decimal:2',
    ];

    // type: deposit | withdraw | bet | win | rebate | bonus
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getAmountColorAttribute(): string
    {
        return in_array($this->type, ['deposit','win','rebate','bonus']) ? 'green' : 'red';
    }

    public function getSignedAmountAttribute(): string
    {
        $sign = in_array($this->type, ['deposit','win','rebate','bonus']) ? '+' : '-';
        return $sign . '৳' . number_format(abs($this->amount), 2);
    }
}
