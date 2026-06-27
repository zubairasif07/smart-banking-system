<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $appends = ['fullName', 'accountType', 'joinedDate', 'twoFactorEnabled'];

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'full_name',
        'email',
        'password',
        'phone',
        'cnic',
        'role',
        'account_type',
        'balance',
        'status',
        'joined_date',
        'two_factor_enabled',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'balance' => 'decimal:2',
        'two_factor_enabled' => 'boolean',
        'joined_date' => 'date:Y-m-d',
    ];

    public function getFullNameAttribute()
    {
        return $this->attributes['full_name'] ?? null;
    }

    public function getAccountTypeAttribute()
    {
        return $this->attributes['account_type'] ?? null;
    }

    public function getJoinedDateAttribute()
    {
        return $this->attributes['joined_date'] ? date('Y-m-d', strtotime($this->attributes['joined_date'])) : null;
    }

    public function getTwoFactorEnabledAttribute()
    {
        return (bool) ($this->attributes['two_factor_enabled'] ?? false);
    }
}
