<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LoansTableSeeder extends Seeder
{
    public function run()
    {
        $demo = DB::table('users')->where('email', 'user@smartbank.com')->first();
        if (! $demo) return;

        // Ensure a demo loan exists matching the current loans schema
        $exists = DB::table('loans')
            ->where('user_id', $demo->id)
            ->where('amount', 5000.00)
            ->exists();

        if (! $exists) {
            DB::table('loans')->insert([
                'user_id' => $demo->id,
                'amount' => 5000.00,
                'term_months' => 24,
                'interest_rate' => 7.50,
                'status' => 'Approved',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
