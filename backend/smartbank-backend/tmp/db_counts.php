<?php
$dbHost='127.0.0.1';
$dbPort='3306';
$dbName='smart-bank';
$dbUser='root';
$dbPass='';
try {
    $pdo=new PDO("mysql:host=$dbHost;port=$dbPort;dbname=$dbName;charset=utf8mb4", $dbUser, $dbPass);
} catch (Exception $e) {
    echo "DB connect error: " . $e->getMessage() . PHP_EOL;
    exit(1);
}
$tables=['users','transactions','loans','cards','notifications'];
foreach($tables as $t) {
    try { $c=$pdo->query("select count(*) from $t")->fetchColumn(); } catch (Exception $e) { $c='N/A'; }
    echo "$t:$c\n";
}
