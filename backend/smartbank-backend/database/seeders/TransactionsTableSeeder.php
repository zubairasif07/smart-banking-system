<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TransactionsTableSeeder extends Seeder
{
    public function run()
    {
        $admin = DB::table('users')->where('email', 'admin@smartbank.com')->first();
        $demo = DB::table('users')->where('email', 'user@smartbank.com')->first();

        if ($admin) {
            // Insert only if a matching transaction doesn't already exist
            $exists = DB::table('transactions')
                ->where('user_id', $admin->id)
                ->where('description', 'Initial admin deposit')
                ->exists();

            if (! $exists) {
                DB::table('transactions')->insert([
                    'user_id' => $admin->id,
                    'date' => now()->toDateString(),
                    'description' => 'Initial admin deposit',
                    'type' => 'Deposit',
                    'amount' => 100000.00,
                    'status' => 'Completed',
                    'created_at' => now(),
                ]);
            }
        }

        if ($demo) {
            $salaryExists = DB::table('transactions')
                ->where('user_id', $demo->id)
                ->where('description', 'Salary deposit')
                ->exists();

            if (! $salaryExists) {
                DB::table('transactions')->insert([
                    'user_id' => $demo->id,
                    'date' => now()->subDays(2)->toDateString(),
                    'description' => 'Salary deposit',
                    'type' => 'Deposit',
                    'amount' => 25000.00,
                    'status' => 'Completed',
                    'created_at' => now()->subDays(2),
                ]);
            }

            $coffeeExists = DB::table('transactions')
                ->where('user_id', $demo->id)
                ->where('description', 'Coffee shop')
                ->exists();

            if (! $coffeeExists) {
                DB::table('transactions')->insert([
                    'user_id' => $demo->id,
                    'date' => now()->subDay()->toDateString(),
                    'description' => 'Coffee shop',
                    'type' => 'Payment',
                    'amount' => 3.50,
                    'status' => 'Completed',
                    'created_at' => now()->subDay(),
                ]);
            }
        }
    }
}
