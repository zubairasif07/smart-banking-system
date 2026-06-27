<?php
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'http://127.0.0.1:8000/api/auth/register');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['fullName' => 'Test User', 'email' => 'newtest@example.com', 'password' => 'password@123', 'phone' => '+92 300 1234567', 'accountType' => 'Standard']));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
$response = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
echo 'HTTP ' . $code . PHP_EOL;
echo $response . PHP_EOL;
curl_close($ch);
