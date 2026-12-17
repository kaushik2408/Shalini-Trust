<?php
/*
 * Verifies Razorpay payment signature.
 * signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
 */
require __DIR__ . '/config.php';
require __DIR__ . '/helpers.php';
only_post();

$in = read_json_body();
$orderId   = clean((string)($in['razorpay_order_id'] ?? ''), 100);
$paymentId = clean((string)($in['razorpay_payment_id'] ?? ''), 100);
$signature = clean((string)($in['razorpay_signature'] ?? ''), 200);
$receipt   = clean((string)($in['receipt'] ?? ''), 100);

if ($orderId === '' || $paymentId === '' || $signature === '') {
    json_out(['success' => false, 'message' => 'Incomplete payment details received.'], 422);
}

$expected = hash_hmac('sha256', $orderId . '|' . $paymentId, RZP_KEY_SECRET);

if (!hash_equals($expected, $signature)) {
    error_log("Signature mismatch for order $orderId");
    json_out(['success' => false, 'message' => 'Payment signature verification failed.'], 400);
}

// Mark donation as verified in our log
append_csv(DATA_DIR . '/donations.csv', [
    date('c'), 'VERIFIED', $orderId, $paymentId, $receipt, '', '', '', '', RAZORPAY_MODE
]);

json_out([
    'success'    => true,
    'message'    => 'Payment verified successfully.',
    'payment_id' => $paymentId,
]);
