<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GameLog extends Model
{
    protected $fillable = [
        'user_id', 'game_id', 'game_name', 'game_type',
        'bet_amount', 'win_amount', 'result', 'multiplier',
    ];

    protected $casts = [
        'bet_amount' => 'decimal:2',
        'win_amount' => 'decimal:2',
        'multiplier' => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getProfitAttribute(): float
    {
        return (float)$this->win_amount - (float)$this->bet_amount;
    }
}
