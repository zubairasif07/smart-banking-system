<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Loan;

class LoanController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $q = Loan::query();
        if ($user->role !== 'admin') {
            $q->where('user_id', $user->id);
        }
        $loans = $q->orderBy('created_at', 'desc')->get();
        return response()->json(['loans' => $loans]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'loanType' => 'required|string',
            'amount' => 'required|numeric',
            'term' => 'required|string',
            'purpose' => 'required|string',
            'rate' => 'required|string',
        ]);

        $termMonths = intval(filter_var($data['term'], FILTER_SANITIZE_NUMBER_INT)) ?: 12;
        $interestRate = floatval(str_replace('%', '', $data['rate'])) ?: 0;

        $loan = Loan::create([
            'user_id' => $request->user()->id,
            'amount' => $data['amount'],
            'term_months' => $termMonths,
            'interest_rate' => $interestRate,
            'status' => 'Pending',
            'loan_type' => $data['loanType'],
            'purpose' => $data['purpose'],
            'rate' => $data['rate'],
            'applied_date' => now()->toDateString(),
            'user_name' => $request->user()->full_name,
            'user_email' => $request->user()->email,
        ]);

        return response()->json(['loan' => $loan], 201);
    }

    public function approve(Request $request, $id)
    {
        $loan = Loan::findOrFail($id);
        $loan->status = 'Approved';
        $loan->save();
        return response()->json(['loan' => $loan]);
    }

    public function reject(Request $request, $id)
    {
        $loan = Loan::findOrFail($id);
        $loan->status = 'Rejected';
        $loan->save();
        return response()->json(['loan' => $loan]);
    }
}
