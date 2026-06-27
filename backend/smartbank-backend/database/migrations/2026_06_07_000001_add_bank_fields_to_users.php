<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'full_name')) {
                $table->string('full_name')->nullable()->after('id');
            }
            if (!Schema::hasColumn('users', 'phone')) {
                $table->string('phone', 50)->nullable()->after('password');
            }
            if (!Schema::hasColumn('users', 'cnic')) {
                $table->string('cnic', 30)->nullable()->after('phone');
            }
            if (!Schema::hasColumn('users', 'role')) {
                $table->enum('role', ['user','admin'])->default('user')->after('cnic');
            }
            if (!Schema::hasColumn('users', 'account_type')) {
                $table->string('account_type')->default('Standard')->after('role');
            }
            if (!Schema::hasColumn('users', 'balance')) {
                $table->decimal('balance', 15, 2)->default(0)->after('account_type');
            }
            if (!Schema::hasColumn('users', 'status')) {
                $table->enum('status', ['active','frozen'])->default('active')->after('balance');
            }
            if (!Schema::hasColumn('users', 'joined_date')) {
                $table->date('joined_date')->nullable()->after('status');
            }
            if (!Schema::hasColumn('users', 'two_factor_enabled')) {
                $table->boolean('two_factor_enabled')->default(false)->after('joined_date');
            }
        });

        // Populate full_name from name if empty
        if (Schema::hasColumn('users', 'name')) {
            \DB::table('users')->whereNull('full_name')->update(['full_name' => \DB::raw('name')]);
        }
    }

    public function down()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['full_name','phone','cnic','role','account_type','balance','status','joined_date','two_factor_enabled']);
        });
    }
};
