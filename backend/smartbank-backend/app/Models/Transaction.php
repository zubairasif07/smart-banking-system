<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $appends = ['userId'];

    protected $fillable = [
        'user_id',
        'date',
        'description',
        'type',
        'amount',
        'status',
        'account',
        'meta',
    ];

    protected $casts = [
        'meta' => 'array',
        'amount' => 'decimal:2',
    ];

    public function getUserIdAttribute()
    {
        return $this->attributes['user_id'];
    }
}
