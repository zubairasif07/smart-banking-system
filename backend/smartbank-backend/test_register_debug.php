<?php
// Test if route exists
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'http://127.0.0.1:8000/api/auth/register');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['fullName' => 'Test User', 'email' => 'newtest@example.com', 'password' => 'password@123', 'phone' => '+92 300 1234567', 'accountType' => 'Standard']));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
$response = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$headers = curl_getinfo($ch);
echo 'HTTP ' . $code . PHP_EOL;
echo 'URL: ' . $headers['url'] . PHP_EOL;
if (isset($headers['redirect_url'])) {
    echo 'Redirect: ' . $headers['redirect_url'] . PHP_EOL;
}
echo PHP_EOL . $response . PHP_EOL;
curl_close($ch);
