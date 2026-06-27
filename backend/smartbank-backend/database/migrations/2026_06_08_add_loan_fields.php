<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('loans', function (Blueprint $table) {
            // Check if columns don't exist before adding
            if (!Schema::hasColumn('loans', 'loan_type')) {
                $table->string('loan_type')->nullable();
            }
            if (!Schema::hasColumn('loans', 'purpose')) {
                $table->string('purpose')->nullable();
            }
            if (!Schema::hasColumn('loans', 'rate')) {
                $table->string('rate')->nullable();
            }
            if (!Schema::hasColumn('loans', 'applied_date')) {
                $table->date('applied_date')->nullable();
            }
            if (!Schema::hasColumn('loans', 'user_name')) {
                $table->string('user_name')->nullable();
            }
            if (!Schema::hasColumn('loans', 'user_email')) {
                $table->string('user_email')->nullable();
            }
            if (!Schema::hasColumn('loans', 'updated_at')) {
                $table->timestamp('updated_at')->nullable()->default(DB::raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
            }
        });
    }

    public function down()
    {
        Schema::table('loans', function (Blueprint $table) {
            if (Schema::hasColumn('loans', 'loan_type')) {
                $table->dropColumn('loan_type');
            }
            if (Schema::hasColumn('loans', 'purpose')) {
                $table->dropColumn('purpose');
            }
            if (Schema::hasColumn('loans', 'rate')) {
                $table->dropColumn('rate');
            }
            if (Schema::hasColumn('loans', 'applied_date')) {
                $table->dropColumn('applied_date');
            }
            if (Schema::hasColumn('loans', 'user_name')) {
                $table->dropColumn('user_name');
            }
            if (Schema::hasColumn('loans', 'user_email')) {
                $table->dropColumn('user_email');
            }
            if (Schema::hasColumn('loans', 'updated_at')) {
                $table->dropColumn('updated_at');
            }
        });
    }
};
