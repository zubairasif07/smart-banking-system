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
        $q = Transaction::query();
        if ($user->role !== 'admin') {
            $q->where('user_id', $user->id);
        }
        $transactions = $q->orderBy('created_at', 'desc')->get();
        return response()->json(['transactions' => $transactions]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string',
            'type' => 'required|in:Deposit,Withdrawal,Transfer,Payment',
            'account' => 'nullable|string',
        ]);

        $user = $request->user();
        $amount = abs($data['amount']);
        $status = 'Completed';

        if ($data['type'] === 'Deposit') {
            $status = 'Pending';
        } elseif (in_array($data['type'], ['Withdrawal', 'Transfer'])) {
            if ($user->balance < $amount) {
                return response()->json([
                    'message' => 'Insufficient balance for this transaction.'
                ], 422);
            }
            $amount = -$amount;
        }

        $tx = Transaction::create([
            'user_id' => $user->id,
            'date' => now()->toDateString(),
            'description' => $data['description'] ?? null,
            'type' => $data['type'],
            'amount' => $amount,
            'status' => $status,
            'account' => $data['account'] ?? 'Main Wallet',
        ]);

        return response()->json(['transaction' => $tx, 'user' => $user], 201);
    }

    public function approve(Request $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $data = $request->validate([
            'reason' => 'required|string',
        ]);

        $tx = Transaction::findOrFail($id);
        if ($tx->status !== 'Pending') {
            return response()->json(['message' => 'Only pending transactions can be approved.'], 400);
        }

        $tx->status = 'Completed';
        $tx->meta = array_merge($tx->meta ?? [], [
            'approval_reason' => $data['reason'],
            'approved_by' => $user->id,
            'approved_at' => now()->toDateTimeString(),
        ]);
        $tx->save();

        return response()->json(['transaction' => $tx]);
    }

    public function reject(Request $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $data = $request->validate([
            'reason' => 'required|string',
        ]);

        $tx = Transaction::findOrFail($id);
        if ($tx->status !== 'Pending') {
            return response()->json(['message' => 'Only pending transactions can be rejected.'], 400);
        }

        $tx->status = 'Failed';
        $tx->meta = array_merge($tx->meta ?? [], [
            'rejection_reason' => $data['reason'],
            'rejected_by' => $user->id,
            'rejected_at' => now()->toDateTimeString(),
        ]);
        $tx->save();

        return response()->json(['transaction' => $tx]);
    }
}
