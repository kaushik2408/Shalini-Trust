<?php
require __DIR__ . '/config.php';
require __DIR__ . '/helpers.php';
// Only reveals the mode (test/live) - never the keys.
json_out(['success' => true, 'mode' => RAZORPAY_MODE]);
