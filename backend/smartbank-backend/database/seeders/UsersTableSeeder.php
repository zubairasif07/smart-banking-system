<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UsersTableSeeder extends Seeder
{
    public function run()
    {
        // Ensure admin user exists or update it
        DB::table('users')->updateOrInsert(
            ['email' => 'admin@smartbank.com'],
            [
                'full_name' => 'Admin User',
                'name' => 'Admin User',
                'password' => Hash::make('Admin@1234'),
                'phone' => '+92 300 0000000',
                'role' => 'admin',
                'account_type' => 'Admin',
                'balance' => 0,
                'status' => 'active',
                'joined_date' => now()->toDateString(),
                'two_factor_enabled' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        // Ensure demo user exists or update it
        DB::table('users')->updateOrInsert(
            ['email' => 'user@smartbank.com'],
            [
                'full_name' => 'Demo User',
                'name' => 'Demo User',
                'password' => Hash::make('User@1234'),
                'phone' => '+92 300 1234567',
                'role' => 'user',
                'account_type' => 'Premium',
                'balance' => 24580,
                'status' => 'active',
                'joined_date' => now()->toDateString(),
                'two_factor_enabled' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }
}
