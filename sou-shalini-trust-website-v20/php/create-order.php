<?php
/*
 * Creates a Razorpay Order on the SERVER.
 * The amount is validated here (never trust the browser's amount alone).
 */
require __DIR__ . '/config.php';
require __DIR__ . '/helpers.php';
only_post();

$in = read_json_body();

$name  = clean((string)($in['name'] ?? ''), 100);
$email = clean((string)($in['email'] ?? ''), 120);
$phone = preg_replace('/\D/', '', (string)($in['phone'] ?? ''));
$amountRaw = $in['amount'] ?? '';

if (!valid_name($name))  json_out(['success' => false, 'message' => 'Please enter a valid name.'], 422);
if (!valid_email($email)) json_out(['success' => false, 'message' => 'Please enter a valid email address.'], 422);
if (!valid_phone($phone)) json_out(['success' => false, 'message' => 'Please enter a valid 10-digit mobile number.'], 422);

if (!is_numeric($amountRaw) || (int)$amountRaw != $amountRaw) {
    json_out(['success' => false, 'message' => 'Amount must be a whole rupee value.'], 422);
}
$amountRupees = (int)$amountRaw;
if ($amountRupees < MIN_DONATION || $amountRupees > MAX_DONATION) {
    json_out(['success' => false, 'message' => 'Amount must be between ₹' . MIN_DONATION . ' and ₹' . number_format(MAX_DONATION) . '.'], 422);
}

$amountPaise = $amountRupees * 100;   // Razorpay expects paise
$receipt = 'SSCT_' . date('YmdHis') . '_' . bin2hex(random_bytes(3));

$payload = [
    'amount'          => $amountPaise,
    'currency'        => CURRENCY,
    'receipt'         => $receipt,
    'payment_capture' => 1,
    'notes'           => [
        'donor_name'  => $name,
        'donor_email' => $email,
        'donor_phone' => $phone,
        'purpose'     => 'Cancer patient assistance',
    ],
];

$response = null; $status = 0; $err = '';
$body = json_encode($payload);
$auth = base64_encode(RZP_KEY_ID . ':' . RZP_KEY_SECRET);

if (function_exists('curl_init')) {
    // Preferred: cURL
    $ch = curl_init('https://api.razorpay.com/v1/orders');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $body,
        CURLOPT_HTTPHEADER     => ['Content-Type: application/json', 'Authorization: Basic ' . $auth],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 30,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);
    $response = curl_exec($ch);
    $status   = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err      = curl_error($ch);
    curl_close($ch);
} elseif (ini_get('allow_url_fopen')) {
    // Fallback: PHP streams (for hosts without the cURL extension)
    $ctx = stream_context_create(['http' => [
        'method'        => 'POST',
        'header'        => "Content-Type: application/json\r\nAuthorization: Basic $auth\r\n",
        'content'       => $body,
        'timeout'       => 30,
        'ignore_errors' => true,
    ]]);
    $response = @file_get_contents('https://api.razorpay.com/v1/orders', false, $ctx);
    if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m)) {
        $status = (int) $m[1];
    }
    $err = $response === false ? 'stream failed' : '';
} else {
    error_log('Neither cURL nor allow_url_fopen is available on this server.');
    json_out(['success' => false, 'message' => 'Payment cannot be started on this server. Please contact the Trust.'], 500);
}

if ($response === false || $response === null) {
    error_log('Razorpay connection error: ' . $err);
    json_out(['success' => false, 'message' => 'Payment service is unreachable. Please try again shortly.'], 502);
}

$order = json_decode($response, true);
if ($status !== 200 || empty($order['id'])) {
    error_log('Razorpay order error: ' . $response);
    json_out(['success' => false, 'message' => 'Could not create payment order. Please try again.'], 502);
}

// Record a pending donation (no secret data stored)
append_csv(DATA_DIR . '/donations.csv', [
    date('c'), 'PENDING', $order['id'], '', $receipt, $amountRupees, $name, $email, $phone, RAZORPAY_MODE
]);

json_out([
    'success'  => true,
    'order_id' => $order['id'],
    'amount'   => $amountPaise,
    'currency' => CURRENCY,
    'receipt'  => $receipt,
    'key_id'   => RZP_KEY_ID,          // public key only (safe for browser)
    'org_name' => ORG_NAME,
    'logo'     => RAZORPAY_CHECKOUT_LOGO,
    'mode'     => RAZORPAY_MODE,
]);
