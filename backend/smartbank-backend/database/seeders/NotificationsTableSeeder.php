<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NotificationsTableSeeder extends Seeder
{
    public function run()
    {
        $demo = DB::table('users')->where('email', 'user@smartbank.com')->first();
        if (! $demo) return;

        $exists = DB::table('notifications')
            ->where('user_id', $demo->id)
            ->where('title', 'Welcome')
            ->exists();

        if (! $exists) {
            DB::table('notifications')->insert([
                'user_id' => $demo->id,
                'title' => 'Welcome',
                'body' => 'Welcome to SmartBank demo account',
                'type' => 'info',
                'read' => false,
                'created_at' => now(),
            ]);
        }
    }
}
