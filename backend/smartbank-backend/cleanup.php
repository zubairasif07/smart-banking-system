<?php
$db = new PDO('mysql:host=127.0.0.1;dbname=smart-bank', 'root', '');
$statements = [
    'DROP TABLE IF EXISTS transaction_audit',
    'DROP TRIGGER IF EXISTS transactions_after_insert',
    'DROP TRIGGER IF EXISTS loans_after_update',
    'DROP VIEW IF EXISTS user_monthly_transaction_totals',
    'DROP VIEW IF EXISTS users_with_pending_loans',
    'DROP PROCEDURE IF EXISTS sp_process_transaction'
];
foreach ($statements as $stmt) {
    try { 
        $db->exec($stmt); 
        echo $stmt . ' - OK' . PHP_EOL; 
    } catch (Exception $e) { 
        echo $stmt . ' - FAIL: ' . $e->getMessage() . PHP_EOL; 
    }
}
