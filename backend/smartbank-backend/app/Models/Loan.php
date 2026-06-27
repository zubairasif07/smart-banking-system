<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Loan extends Model
{
    use HasFactory;

    protected $appends = ['userId', 'loanType', 'purpose', 'rate', 'term', 'appliedDate', 'userName', 'userEmail'];

    protected $fillable = [
        'user_id',
        'amount',
        'term_months',
        'interest_rate',
        'status',
        'loan_type',
        'purpose',
        'rate',
        'applied_date',
        'user_name',
        'user_email',
    ];

    public function getUserIdAttribute()
    {
        return $this->attributes['user_id'];
    }

    public function getLoanTypeAttribute()
    {
        return $this->attributes['loan_type'] ?? 'Personal Loan';
    }

    public function getPurposeAttribute()
    {
        return $this->attributes['purpose'] ?? 'Loan application';
    }

    public function getRateAttribute()
    {
        return $this->attributes['rate'] ?? ($this->attributes['interest_rate'] ?? null);
    }

    public function getTermAttribute()
    {
        return $this->attributes['term_months'] ? $this->attributes['term_months'] . ' months' : null;
    }

    public function getAppliedDateAttribute()
    {
        return $this->attributes['applied_date'] ? date('Y-m-d', strtotime($this->attributes['applied_date'])) : ($this->created_at ? $this->created_at->toDateString() : null);
    }

    public function getUserNameAttribute()
    {
        return $this->attributes['user_name'];
    }

    public function getUserEmailAttribute()
    {
        return $this->attributes['user_email'];
    }
}
