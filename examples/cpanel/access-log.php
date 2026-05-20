<?php
/*
 * Minimal cPanel-friendly collector for the Goenka Lab access beacon.
 *
 * Expected deployment: this file in the document root, a writable protected
 * .logs directory beside it, and NEXT_PUBLIC_ACCESS_MONITOR_ENDPOINT set to
 * /access-log.php or the matching subpath. The endpoint returns a transparent
 * 1x1 GIF before writing logs so client requests stay fast.
 */

declare(strict_types=1);

// Configuration
// Prefer a log path outside the public web tree, or protect this directory with
// .htaccess in shared hosting environments.
$LOG_DIR  = __DIR__ . '/.logs';
$LOG_FILE = $LOG_DIR . '/access-' . date('Y-m') . '.log';

// Cap individual field length to bound disk usage from malformed clients.
$FIELD_MAX = 512;

// Helpers
function safe_field(?string $value, int $max): string {
    if ($value === null) return '';
    $value = preg_replace('/[\r\n\t]+/', ' ', $value) ?? '';
    if (strlen($value) > $max) {
        $value = substr($value, 0, $max);
    }
    return $value;
}

function client_ip(): string {
    foreach (['HTTP_CF_CONNECTING_IP', 'HTTP_X_FORWARDED_FOR', 'REMOTE_ADDR'] as $key) {
        if (!empty($_SERVER[$key])) {
            $candidate = explode(',', (string)$_SERVER[$key])[0];
            $candidate = trim($candidate);
            if (filter_var($candidate, FILTER_VALIDATE_IP)) {
                return $candidate;
            }
        }
    }
    return '';
}

// Response
ignore_user_abort(true);

header('Content-Type: image/gif');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
if (!empty($_SERVER['HTTP_ORIGIN'])) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
    header('Vary: Origin');
}

echo base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');

if (function_exists('fastcgi_finish_request')) {
    fastcgi_finish_request();
}

// Reject non-GET requests.
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    return;
}

// Fields
$record = [
    'ts'        => gmdate('c'),
    'ip'        => client_ip(),
    'ua'        => safe_field($_SERVER['HTTP_USER_AGENT'] ?? '', $FIELD_MAX),
    'path'      => safe_field($_GET['p']   ?? '', $FIELD_MAX),
    'referrer'  => safe_field($_GET['r']   ?? '', $FIELD_MAX),
    'language'  => safe_field($_GET['l']   ?? '', 32),
    'timezone'  => safe_field($_GET['tz']  ?? '', 64),
    'viewport'  => safe_field(($_GET['vw'] ?? '') . 'x' . ($_GET['vh'] ?? ''), 16),
    'screen'    => safe_field(($_GET['sw'] ?? '') . 'x' . ($_GET['sh'] ?? ''), 16),
    'visitor'   => safe_field($_GET['vid'] ?? '', 64),
    'session'   => safe_field($_GET['sid'] ?? '', 64),
    'client_ts' => safe_field($_GET['t']   ?? '', 32),
];

// Persist
if (!is_dir($LOG_DIR)) {
    @mkdir($LOG_DIR, 0750, true);
}

$line = json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
if ($line !== false) {
    @file_put_contents($LOG_FILE, $line . PHP_EOL, FILE_APPEND | LOCK_EX);
}
