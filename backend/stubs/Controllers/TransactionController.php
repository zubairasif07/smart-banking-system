<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Transaction;
use Illuminate\Support\Facades\Auth;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $transactions = Transaction::where('user_id', $user->id)->orderBy('created_at', 'desc')->get();
        return response()->json(['transactions' => $transactions]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'amount' => 'required|numeric',
            'description' => 'nullable|string',
            'type' => 'required|in:Deposit,Withdrawal,Transfer,Payment',
            'account' => 'nullable|string',
        ]);

        $user = $request->user();

        $tx = Transaction::create([
            'user_id' => $user->id,
            'date' => now()->toDateString(),
            'description' => $data['description'] ?? null,
            'type' => $data['type'],
            'amount' => $data['amount'],
            'status' => 'Completed',
            'account' => $data['account'] ?? 'Main Wallet',
        ]);

        return response()->json(['transaction' => $tx], 201);
    }
}
