<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Card extends Model
{
    use HasFactory;

    protected $appends = ['userId', 'type', 'due', 'number'];

    protected $fillable = ['user_id','name','limit','balance','status','type','number','due'];

    public function getUserIdAttribute()
    {
        return $this->attributes['user_id'];
    }

    public function getTypeAttribute()
    {
        return $this->attributes['type'] ?? 'Standard';
    }

    public function getDueAttribute()
    {
        return $this->attributes['due'] ? date('Y-m-d', strtotime($this->attributes['due'])) : null;
    }

    public function getNumberAttribute()
    {
        return $this->attributes['number'] ?? null;
    }
}
