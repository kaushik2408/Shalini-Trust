<?php
// Block direct browser access to this file (also protected by php/.htaccess)
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) { http_response_code(403); exit('Forbidden'); }
/*
 * =====================================================================
 *  SOU SHALINI TRUST – SERVER CONFIGURATION (PHP)
 *  !! NEVER share this file or upload it to public GitHub !!
 *  Keep the secret key only here (server side). Never put it in HTML/JS.
 * =====================================================================
 */

// ---- 1) Choose mode: 'test' while testing, 'live' for real donations ----
define('RAZORPAY_MODE', 'test');

// ---- 2) Razorpay API keys (Dashboard -> Account & Settings -> API Keys) ----
// Test keys start with rzp_test_   |   Live keys start with rzp_live_
define('RAZORPAY_TEST_KEY_ID',     'rzp_test_XXXXXXXXXXXXXX');
define('RAZORPAY_TEST_KEY_SECRET', 'XXXXXXXXXXXXXXXXXXXXXXXX');
define('RAZORPAY_LIVE_KEY_ID',     'rzp_live_XXXXXXXXXXXXXX');
define('RAZORPAY_LIVE_KEY_SECRET', 'XXXXXXXXXXXXXXXXXXXXXXXX');

// Active keys based on mode
if (RAZORPAY_MODE === 'live') {
    define('RZP_KEY_ID', RAZORPAY_LIVE_KEY_ID);
    define('RZP_KEY_SECRET', RAZORPAY_LIVE_KEY_SECRET);
} else {
    define('RZP_KEY_ID', RAZORPAY_TEST_KEY_ID);
    define('RZP_KEY_SECRET', RAZORPAY_TEST_KEY_SECRET);
}

// ---- 3) Organisation & limits ----
// Optional: full https:// URL of the Trust logo shown in the Razorpay payment window header.
define('RAZORPAY_CHECKOUT_LOGO', '');

define('ORG_NAME', 'Sou Shalini Cancer Treatment Assistance Trust');
define('CURRENCY', 'INR');
define('MIN_DONATION', 100);       // rupees
define('MAX_DONATION', 500000);    // rupees

// ---- 4) Admin email for volunteer notifications (optional, leave '' to disable) ----
define('ADMIN_EMAIL', '');

// ---- 5) Data folder (donation & volunteer records) ----
define('DATA_DIR', __DIR__ . '/../data');
