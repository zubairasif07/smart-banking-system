<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('transactions', function (Blueprint $table) {
            if (!Schema::hasColumn('transactions', 'account')) {
                $table->string('account')->nullable()->after('status');
            }
        });

        Schema::table('cards', function (Blueprint $table) {
            if (!Schema::hasColumn('cards', 'type')) {
                $table->enum('type', ['Standard', 'Platinum', 'Business'])->default('Standard')->after('name');
            }
            if (!Schema::hasColumn('cards', 'number')) {
                $table->string('number')->nullable()->after('type');
            }
            if (!Schema::hasColumn('cards', 'due')) {
                $table->date('due')->nullable()->after('number');
            }
        });

        Schema::table('loans', function (Blueprint $table) {
            if (!Schema::hasColumn('loans', 'loan_type')) {
                $table->string('loan_type')->default('Personal Loan')->after('user_id');
            }
            if (!Schema::hasColumn('loans', 'purpose')) {
                $table->string('purpose')->nullable()->after('loan_type');
            }
            if (!Schema::hasColumn('loans', 'rate')) {
                $table->string('rate')->nullable()->after('interest_rate');
            }
            if (!Schema::hasColumn('loans', 'applied_date')) {
                $table->date('applied_date')->nullable()->after('rate');
            }
            if (!Schema::hasColumn('loans', 'user_name')) {
                $table->string('user_name')->nullable()->after('applied_date');
            }
            if (!Schema::hasColumn('loans', 'user_email')) {
                $table->string('user_email')->nullable()->after('user_name');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'address')) {
                $table->string('address')->nullable()->after('cnic');
            }
        });
    }

    public function down()
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn('account');
        });

        Schema::table('cards', function (Blueprint $table) {
            $table->dropColumn(['type', 'number', 'due']);
        });

        Schema::table('loans', function (Blueprint $table) {
            $table->dropColumn(['loan_type', 'purpose', 'rate', 'applied_date', 'user_name', 'user_email']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('address');
        });
    }
};
