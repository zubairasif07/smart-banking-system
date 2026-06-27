<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\BankNotification;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $q = BankNotification::query();
        if ($user->role !== 'admin') {
            $q->where(function($q) use ($user) {
                $q->where('user_id', $user->id)->orWhereNull('user_id');
            });
        }
        $items = $q->orderBy('created_at', 'desc')->get();
        return response()->json(['notifications' => $items]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string',
            'body' => 'nullable|string',
            'type' => 'nullable|in:info,success,warning',
            'user_id' => 'nullable',
        ]);

        $n = BankNotification::create([
            'title' => $data['title'],
            'body' => $data['body'] ?? null,
            'type' => $data['type'] ?? 'info',
            'user_id' => $data['user_id'] ?? $request->user()->id,
            'read' => false,
        ]);

        return response()->json(['notification' => $n], 201);
    }

    public function markRead(Request $request, $id)
    {
        $n = BankNotification::findOrFail($id);
        $n->read = true;
        $n->save();
        return response()->json(['notification' => $n]);
    }
}
