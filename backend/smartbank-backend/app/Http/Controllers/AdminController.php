<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class AdminController extends Controller
{
    public function users(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $users = User::orderBy('created_at', 'desc')->get();
        return response()->json(['users' => $users]);
    }

    public function updateBalance(Request $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $data = $request->validate(['amount' => 'required|numeric']);
        $user = User::findOrFail($id);
        $user->balance = ($user->balance ?? 0) + $data['amount'];
        $user->save();
        return response()->json(['user' => $user]);
    }

    public function setStatus(Request $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $data = $request->validate(['status' => 'required|in:active,frozen']);
        $user = User::findOrFail($id);
        $user->status = $data['status'];
        $user->save();
        return response()->json(['user' => $user]);
    }
}
