<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function profile(Request $request)
    {
        $user = $request->user();
        return response()->json(['user' => $user]);
    }

    public function update(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'fullName' => 'sometimes|string|max:191',
            'phone' => 'sometimes|string|max:50',
            'cnic' => 'sometimes|string|max:30',
            'address' => 'sometimes|string|max:255',
            'twoFactorEnabled' => 'sometimes|boolean',
        ]);

        if (isset($data['fullName'])) {
            $user->full_name = $data['fullName'];
        }
        if (isset($data['phone'])) {
            $user->phone = $data['phone'];
        }
        if (isset($data['cnic'])) {
            $user->cnic = $data['cnic'];
        }
        if (isset($data['address'])) {
            $user->address = $data['address'];
        }
        if (isset($data['twoFactorEnabled'])) {
            $user->two_factor_enabled = $data['twoFactorEnabled'];
        }

        $user->save();
        return response()->json(['user' => $user]);
    }

    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'oldPassword' => 'required|string',
            'newPassword' => 'required|string|min:8',
        ]);

        $user = $request->user();
        if (!Hash::check($data['oldPassword'], $user->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 400);
        }

        $user->password = Hash::make($data['newPassword']);
        $user->save();

        return response()->json(['message' => 'Password changed successfully.']);
    }
}
