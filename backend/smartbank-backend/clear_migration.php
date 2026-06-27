<?php
try {
    $db = new PDO('mysql:host=127.0.0.1;dbname=smart-bank', 'root', '');
    $db->exec("DELETE FROM migrations WHERE migration = '2026_06_08_000000_add_missing_columns_to_loans'");
    echo "Cleared failed migration record\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
