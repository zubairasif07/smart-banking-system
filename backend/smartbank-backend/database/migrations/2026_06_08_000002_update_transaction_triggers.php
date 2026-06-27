<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        DB::statement('DROP TRIGGER IF EXISTS transactions_after_insert');
        DB::statement('DROP TRIGGER IF EXISTS transactions_after_update');

        DB::unprepared(<<<'SQL'
CREATE TRIGGER transactions_after_insert
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
  IF NEW.status = 'Completed' THEN
    UPDATE users
    SET balance = balance + NEW.amount
    WHERE id = NEW.user_id;
  END IF;
  INSERT INTO transaction_audit (transaction_id, user_id, amount, action, created_at)
  VALUES (NEW.id, NEW.user_id, NEW.amount, 'Transaction recorded', CURRENT_TIMESTAMP);
END;
SQL
        );

        DB::unprepared(<<<'SQL'
CREATE TRIGGER transactions_after_update
AFTER UPDATE ON transactions
FOR EACH ROW
BEGIN
  IF OLD.status <> 'Completed' AND NEW.status = 'Completed' THEN
    UPDATE users
    SET balance = balance + NEW.amount
    WHERE id = NEW.user_id;
    INSERT INTO transaction_audit (transaction_id, user_id, amount, action, created_at)
    VALUES (NEW.id, NEW.user_id, NEW.amount, 'Transaction approved', CURRENT_TIMESTAMP);
  END IF;
END;
SQL
        );
    }

    public function down()
    {
        DB::statement('DROP TRIGGER IF EXISTS transactions_after_update');
        DB::statement('DROP TRIGGER IF EXISTS transactions_after_insert');

        DB::unprepared(<<<'SQL'
CREATE TRIGGER transactions_after_insert
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
  UPDATE users
  SET balance = balance + NEW.amount
  WHERE id = NEW.user_id;
  INSERT INTO transaction_audit (transaction_id, user_id, amount, action, created_at)
  VALUES (NEW.id, NEW.user_id, NEW.amount, 'Transaction recorded', CURRENT_TIMESTAMP);
END;
SQL
        );
    }
};
