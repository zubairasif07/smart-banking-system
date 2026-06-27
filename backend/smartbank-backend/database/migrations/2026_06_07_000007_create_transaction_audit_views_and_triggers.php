<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        Schema::create('transaction_audit', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('transaction_id');
            $table->unsignedBigInteger('user_id');
            $table->decimal('amount', 15, 2);
            $table->string('action');
            $table->timestamp('created_at')->useCurrent();

            $table->foreign('transaction_id')->references('id')->on('transactions')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });

        DB::statement(<<<'SQL'
CREATE VIEW user_monthly_transaction_totals AS
SELECT
  user_id,
  YEAR(`date`) AS `year`,
  MONTH(`date`) AS `month`,
  SUM(`amount`) AS `net_amount`,
  SUM(CASE WHEN `amount` > 0 THEN `amount` ELSE 0 END) AS `total_credits`,
  SUM(CASE WHEN `amount` < 0 THEN -`amount` ELSE 0 END) AS `total_debits`
FROM `transactions`
GROUP BY `user_id`, YEAR(`date`), MONTH(`date`);
SQL
        );

        DB::statement(<<<'SQL'
CREATE VIEW users_with_pending_loans AS
SELECT
  u.id,
  u.full_name,
  u.email,
  (SELECT COUNT(*) FROM loans l WHERE l.user_id = u.id AND l.status = 'Pending') AS pending_loan_count
FROM users u
WHERE EXISTS (SELECT 1 FROM loans l WHERE l.user_id = u.id AND l.status = 'Pending');
SQL
        );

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

        DB::unprepared(<<<'SQL'
CREATE TRIGGER loans_after_update
AFTER UPDATE ON loans
FOR EACH ROW
BEGIN
  IF NEW.status = 'Approved' AND OLD.status <> 'Approved' THEN
    INSERT INTO notifications (user_id, title, body, type, created_at)
    VALUES (NEW.user_id, 'Loan approved', CONCAT('Your loan #', NEW.id, ' is now approved.'), 'success', CURRENT_TIMESTAMP);
  END IF;
END;
SQL
        );

        DB::statement(<<<'SQL'
DROP PROCEDURE IF EXISTS sp_process_transaction;
SQL
        );

        DB::statement(<<<'SQL'
CREATE PROCEDURE sp_process_transaction(
  IN _user_id INT UNSIGNED,
  IN _amount DECIMAL(15,2),
  IN _type VARCHAR(20),
  IN _description VARCHAR(255),
  IN _account VARCHAR(100),
  IN _meta JSON
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;
  START TRANSACTION;
  INSERT INTO transactions (`user_id`, `date`, `description`, `type`, `amount`, `status`, `meta`, `created_at`, `account`)
  VALUES (_user_id, CURDATE(), _description, _type, _amount, 'Completed', _meta, CURRENT_TIMESTAMP, _account);
  UPDATE users
  SET balance = balance + _amount
  WHERE id = _user_id;
  COMMIT;
END;
SQL
        );

        DB::statement(<<<'SQL'
DROP PROCEDURE IF EXISTS sp_approve_loan;
SQL
        );

        DB::statement(<<<'SQL'
CREATE PROCEDURE sp_approve_loan(
  IN _loan_id BIGINT UNSIGNED
)
BEGIN
  DECLARE _user_id INT UNSIGNED;
  DECLARE _amount DECIMAL(15,2);
  SELECT user_id, amount INTO _user_id, _amount
  FROM loans
  WHERE id = _loan_id;
  START TRANSACTION;
  UPDATE loans
  SET status = 'Approved'
  WHERE id = _loan_id;
  INSERT INTO notifications (user_id, title, body, type, created_at)
  VALUES (_user_id, 'Loan approved', CONCAT('Your loan #', _loan_id, ' has been approved for PKR ', FORMAT(_amount,2)), 'success', CURRENT_TIMESTAMP);
  COMMIT;
END;
SQL
        );
    }

    public function down()
    {
        DB::statement('DROP TRIGGER IF EXISTS transactions_after_insert');
        DB::statement('DROP TRIGGER IF EXISTS loans_after_update');
        DB::statement('DROP VIEW IF EXISTS user_monthly_transaction_totals');
        DB::statement('DROP VIEW IF EXISTS users_with_pending_loans');
        DB::statement('DROP PROCEDURE IF EXISTS sp_process_transaction');
        DB::statement('DROP PROCEDURE IF EXISTS sp_approve_loan');
        Schema::dropIfExists('transaction_audit');
    }
};
