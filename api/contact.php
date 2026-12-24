<?php
/* POST /api/contact.php  (JSON atau form biasa) -> email ke admin@pdrtechnology.net */
declare(strict_types=1);
use PHPMailer\PHPMailer\PHPMailer;
require __DIR__ . '/PHPMailer/Exception.php';
require __DIR__ . '/PHPMailer/PHPMailer.php';
require __DIR__ . '/PHPMailer/SMTP.php';
$cfg = require __DIR__ . '/config.php';

/* CORS */
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Vary: Origin');
if (in_array($origin, $cfg['origins'], true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
}
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') { http_response_code(204); exit; }

$json = str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json');
function reply(int $code, array $data): never {
    global $json;
    http_response_code($code);
    if ($json) { header('Content-Type: application/json; charset=utf-8'); echo json_encode($data); }
    else { header('Content-Type: text/html; charset=utf-8'); echo '<!doctype html><meta name="viewport" content="width=device-width"><p style="font:18px sans-serif;padding:2rem">' . ($data['ok'] ? 'Permintaan terkirim. / Request sent.' : 'Belum terkirim, periksa isian Anda. / Not sent, please check your answers.') . ' <a href="../">pdrtechnology.net</a></p>'; }
    exit;
}
if ($method !== 'POST') reply(405, ['ok' => false, 'error' => 'method']);
$in = $json ? json_decode((string) file_get_contents('php://input', false, null, 0, 30000), true) : $_POST;
if (!is_array($in)) reply(400, ['ok' => false, 'error' => 'body']);

$line = fn(string $k, int $n = 160): string => mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', is_string($in[$k] ?? null) ? $in[$k] : '')), 0, $n);
$name = $line('name'); $email = $line('email'); $service = $line('service');
$message = mb_substr(trim(is_string($in['message'] ?? null) ? $in['message'] : ''), 0, 4000);

if ($line('website') !== '') reply(200, ['ok' => true]);            // jebakan bot
$bad = [];
if (mb_strlen($name) < 2) $bad[] = 'name';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $bad[] = 'email';
if ($service === '') $bad[] = 'service';
if (mb_strlen($message) < 10) $bad[] = 'message';
if ($bad) reply(422, ['ok' => false, 'error' => 'invalid', 'fields' => $bad]);

/* batas per IP */
$fp = fopen(sys_get_temp_dir() . '/pdrform_' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? '')), 'c+');
if ($fp) {
    flock($fp, LOCK_EX);
    $hits = array_filter(explode(',', (string) stream_get_contents($fp)), fn($t) => (int) $t > time() - 3600);
    if (count($hits) >= $cfg['max_per_hour']) { fclose($fp); reply(429, ['ok' => false, 'error' => 'rate']); }
    $hits[] = time(); ftruncate($fp, 0); rewind($fp); fwrite($fp, implode(',', $hits)); fclose($fp);
}

$rows = ['Nama' => $name, 'Perusahaan' => $line('company'), 'Negara/kota' => $line('country'), 'Email' => $email, 'Telepon/WhatsApp' => $line('phone'), 'Layanan' => $service, 'Bahasa halaman' => $line('lang', 5)];
$text = "Permintaan kerja sama dari pdrtechnology.net\n\n";
foreach ($rows as $k => $v) $text .= "$k: " . ($v === '' ? '-' : $v) . "\n";
$text .= "\nPesan:\n$message\n\nDikirim: " . (new DateTime('now', new DateTimeZone('Asia/Jakarta')))->format('d-m-Y H:i') . " WIB\n";

$m = new PHPMailer(true);
try {
    $m->CharSet = 'UTF-8';
    $s = $cfg['smtp'];
    if ($s['pass'] !== '') { $m->isSMTP(); $m->Host = $s['host']; $m->Port = $s['port']; $m->SMTPSecure = $s['secure']; $m->SMTPAuth = true; $m->Username = $s['user']; $m->Password = $s['pass']; $m->Timeout = 15; }
    $m->setFrom($cfg['from'], $cfg['from_name']);
    $m->addAddress($cfg['to']);
    $m->addReplyTo($email, $name);
    $m->Subject = "Kerja sama: $service - " . ($line('company') ?: $name);
    $m->Body = $text;
    $m->send();
    reply(200, ['ok' => true]);
} catch (Throwable $e) {
    error_log('contact.php: ' . $e->getMessage());
    reply(500, ['ok' => false, 'error' => 'send']);
}
