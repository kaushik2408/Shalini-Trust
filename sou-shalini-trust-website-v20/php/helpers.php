<?php
declare(strict_types=1);

function json_out(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function only_post(): void {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_out(['success' => false, 'message' => 'Method not allowed.'], 405);
    }
}

function read_json_body(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '[]', true);
    if (!is_array($data)) json_out(['success' => false, 'message' => 'Invalid request body.'], 400);
    return $data;
}

/* Length and substring that work even when the mbstring extension is missing */
function slen(string $v): int {
    return function_exists('mb_strlen') ? mb_strlen($v, 'UTF-8') : strlen($v);
}
function ssub(string $v, int $max): string {
    return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
}

function clean(string $v, int $max = 200): string {
    $v = trim(strip_tags($v));
    return ssub($v, $max);
}

function valid_email(string $e): bool {
    return (bool) filter_var($e, FILTER_VALIDATE_EMAIL);
}

function valid_phone(string $p): bool {
    return (bool) preg_match('/^[6-9]\d{9}$/', $p);
}

function valid_name(string $n): bool {
    return (bool) preg_match('/^[\p{L}][\p{L} .\'\-]{2,99}$/u', $n);
}

function append_csv(string $file, array $row): void {
    if (!is_dir(dirname($file))) mkdir(dirname($file), 0755, true);
    $fp = fopen($file, 'a');
    if ($fp === false) throw new RuntimeException('Cannot write record.');
    flock($fp, LOCK_EX);
    fputcsv($fp, $row);
    flock($fp, LOCK_UN);
    fclose($fp);
}
