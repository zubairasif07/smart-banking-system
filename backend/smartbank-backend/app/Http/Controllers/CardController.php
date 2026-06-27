<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Card;

class CardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $q = Card::query();
        if ($user->role !== 'admin') {
            $q->where('user_id', $user->id);
        }
        $cards = $q->orderBy('created_at', 'desc')->get();
        return response()->json(['cards' => $cards]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'limit' => 'required|numeric',
            'type' => 'nullable|in:Standard,Platinum,Business',
        ]);

        $card = Card::create([
            'user_id' => $request->user()->id,
            'name' => $data['name'],
            'limit' => $data['limit'],
            'balance' => 0,
            'status' => 'Active',
            'type' => $data['type'] ?? 'Standard',
            'number' => 'xxxx-xxxx-xxxx-' . str_pad(strval(rand(1000, 9999)), 4, '0', STR_PAD_LEFT),
            'due' => now()->addDays(30)->toDateString(),
        ]);

        return response()->json(['card' => $card], 201);
    }

    public function block(Request $request, $id)
    {
        $card = Card::findOrFail($id);
        $card->status = 'Blocked';
        $card->save();
        return response()->json(['card' => $card]);
    }

    public function unblock(Request $request, $id)
    {
        $card = Card::findOrFail($id);
        $card->status = 'Active';
        $card->save();
        return response()->json(['card' => $card]);
    }
}
