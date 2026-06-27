<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BankNotification extends Model
{
    use HasFactory;

    protected $table = 'notifications';

    protected $appends = ['description'];

    protected $fillable = ['user_id','title','body','type','read'];

    public function getDescriptionAttribute()
    {
        return $this->attributes['body'];
    }
}
