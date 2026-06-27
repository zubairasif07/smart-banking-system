<?php
$pdo = new PDO('mysql:host=127.0.0.1;dbname=smart-bank', 'root', '');
$stmt = $pdo->query('DESC users');
echo "Column | Type | Null | Key | Default\n";
echo str_repeat("-", 80) . "\n";
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    echo $row['Field'] . " | " . $row['Type'] . " | " . $row['Null'] . " | " . $row['Key'] . " | " . ($row['Default'] ?? 'NULL') . "\n";
}
