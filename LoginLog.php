<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LoginLog extends Model
{
    protected $fillable = [
        'user_id', 'phone', 'ip', 'user_agent',
        'status', 'failure_reason',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
