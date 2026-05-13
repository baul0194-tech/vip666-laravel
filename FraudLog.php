<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FraudLog extends Model
{
    protected $fillable = ['user_id', 'ip', 'score', 'action', 'signals', 'amount'];

    protected $casts = [
        'signals' => 'array',
        'score'   => 'integer',
        'amount'  => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getActionColorAttribute(): string
    {
        return match($this->action) {
            'block'  => '#e74c3c',
            'review' => '#f39c12',
            default  => '#27ae60',
        };
    }
}
