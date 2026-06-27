<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CardsTableSeeder extends Seeder
{
    public function run()
    {
        $demo = DB::table('users')->where('email', 'user@smartbank.com')->first();
        if (! $demo) return;

        $exists = DB::table('cards')
            ->where('user_id', $demo->id)
            ->where('name', 'Demo Card')
            ->exists();

        if (! $exists) {
            DB::table('cards')->insert([
                'user_id' => $demo->id,
                'name' => 'Demo Card',
                'limit' => 100000.00,
                'balance' => 0,
                'status' => 'Active',
                'created_at' => now(),
            ]);
        }
    }
}
