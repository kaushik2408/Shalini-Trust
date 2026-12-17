<?php
/*
 * Saves volunteer registrations to data/volunteers.csv
 * and optionally emails the admin (set ADMIN_EMAIL in config.php).
 */
require __DIR__ . '/config.php';
require __DIR__ . '/helpers.php';
only_post();

$in = read_json_body();

// Honeypot: bots fill hidden 'website' field
if (!empty($in['website'])) json_out(['success' => true, 'message' => 'Thank you!']);

$name    = clean((string)($in['name'] ?? ''), 100);
$email   = clean((string)($in['email'] ?? ''), 120);
$phone   = preg_replace('/\D/', '', (string)($in['phone'] ?? ''));
$city    = clean((string)($in['city'] ?? ''), 80);
$message = clean((string)($in['message'] ?? ''), 800);

$errors = [];
if (!valid_name($name))        $errors[] = 'Please enter a valid full name.';
if (!valid_email($email))      $errors[] = 'Please enter a valid email address.';
if (!valid_phone($phone))      $errors[] = 'Please enter a valid 10-digit mobile number.';
if (slen($city) < 2)      $errors[] = 'Please enter your city.';
if (slen($message) < 10)  $errors[] = 'Message must be at least 10 characters.';

if ($errors) json_out(['success' => false, 'message' => implode(' ', $errors)], 422);

try {
    append_csv(DATA_DIR . '/volunteers.csv', [date('c'), $name, $email, $phone, $city, $message]);
} catch (Throwable $e) {
    error_log('Volunteer save failed: ' . $e->getMessage());
    json_out(['success' => false, 'message' => 'Could not save your registration. Please try again later.'], 500);
}

if (ADMIN_EMAIL !== '') {
    $subject = 'New volunteer registration - ' . $name;
    $body = "Name: $name\nEmail: $email\nPhone: $phone\nCity: $city\n\nMessage:\n$message\n";
    @mail(ADMIN_EMAIL, $subject, $body, "From: website@example.org\r\nContent-Type: text/plain; charset=UTF-8");
}

json_out(['success' => true, 'message' => 'Thank you for registering as a volunteer. Our team will contact you soon.']);
