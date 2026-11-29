<?php
require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out($a, $code = 200) { http_response_code($code); echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function fail($err, $msg, $code = 400) { out(array('ok' => false, 'error' => $err, 'msg' => $msg), $code); }

/* ---------- قاعدة البيانات (SQLite، لا تحتاج أي إعداد) ---------- */
function secret() {
    static $s = null;
    if ($s !== null) return $s;
    if (!is_dir(DATA_DIR)) { @mkdir(DATA_DIR, 0750, true); }
    $f = DATA_DIR . '/secret.key';
    if (!is_file($f)) {
        @file_put_contents($f, bin2hex(random_bytes(32)));
        @file_put_contents(DATA_DIR . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
        @file_put_contents(DATA_DIR . '/index.html', '');
    }
    $s = trim((string)@file_get_contents($f));
    if ($s === '') fail('server', 'تعذر الكتابة في مجلد data. أعطه صلاحية الكتابة.', 500);
    return $s;
}

function db() {
    static $p = null;
    if ($p) return $p;
    $file = DATA_DIR . '/sg-' . substr(secret(), 0, 12) . '.sqlite';
    $p = new PDO('sqlite:' . $file);
    $p->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $p->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $p->exec('PRAGMA busy_timeout=5000');
    $p->exec('PRAGMA journal_mode=WAL');
    $p->exec('CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        name_key TEXT NOT NULL UNIQUE,
        level TEXT NOT NULL DEFAULT "B1",
        pass TEXT NOT NULL,
        verified INTEGER NOT NULL DEFAULT 0,
        created INTEGER NOT NULL,
        data TEXT,
        ts INTEGER NOT NULL DEFAULT 0)');
    $p->exec('CREATE TABLE IF NOT EXISTS sessions(h TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL)');
    $p->exec('CREATE TABLE IF NOT EXISTS codes(
        email TEXT NOT NULL, type TEXT NOT NULL, h TEXT NOT NULL,
        exp INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL,
        PRIMARY KEY(email, type))');
    $p->exec('CREATE TABLE IF NOT EXISTS rl(k TEXT NOT NULL, t INTEGER NOT NULL)');
    $p->exec('CREATE INDEX IF NOT EXISTS rl_k ON rl(k, t)');
    return $p;
}

/* ---------- أدوات ---------- */
function ip() { return isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0'; }
function nkey($n) { return mb_strtolower(trim(preg_replace('/\s+/u', ' ', $n)), 'UTF-8'); }
function is_https() {
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
}
function throttle($k, $max, $win) {
    $d = db(); $now = time();
    $d->prepare('DELETE FROM rl WHERE t<?')->execute(array($now - 3600));
    $s = $d->prepare('SELECT COUNT(*) FROM rl WHERE k=? AND t>?');
    $s->execute(array($k, $now - $win));
    if ((int)$s->fetchColumn() >= $max) fail('rate', 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.', 429);
    $d->prepare('INSERT INTO rl(k,t) VALUES(?,?)')->execute(array($k, $now));
}
function v_email($e) {
    $e = strtolower(trim((string)$e));
    if (strlen($e) > 120 || !filter_var($e, FILTER_VALIDATE_EMAIL)) fail('email', 'اكتب إيميلاً صحيحاً.');
    return $e;
}
function v_pass($p) {
    $p = (string)$p;
    if (strlen($p) < 8 || strlen($p) > 200 || !preg_match('/\p{L}/u', $p) || !preg_match('/\d/', $p))
        fail('pass', 'كلمة السر: 8 أحرف على الأقل وفيها حروف وأرقام.');
    return $p;
}
function v_level($l) { return in_array($l, array('A2', 'B1', 'B2'), true) ? $l : 'B1'; }

/* ---------- الإيميل ---------- */
function send_mail($to, $subject, $html) {
    if (MAIL_MODE === 'log') {
        @file_put_contents(DATA_DIR . '/mail.log', date('c') . " TO $to | $subject\n$html\n\n", FILE_APPEND);
        return true;
    }
    $from = '=?UTF-8?B?' . base64_encode(MAIL_FROM_NAME) . '?= <' . MAIL_FROM . '>';
    $subj = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $body = chunk_split(base64_encode($html));
    $hdr  = "From: $from\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n";
    if (MAIL_MODE === 'smtp') return smtp_send($to, $subj, $hdr, $body);
    return @mail($to, $subj, $body, $hdr);
}

function smtp_send($to, $subj, $hdr, $body) {
    $ssl = (SMTP_PORT == 465);
    $fp = @stream_socket_client(($ssl ? 'ssl://' : 'tcp://') . SMTP_HOST . ':' . SMTP_PORT, $en, $es, 15);
    if (!$fp) return false;
    stream_set_timeout($fp, 15);
    $rd = function () use ($fp) {
        $r = '';
        while (($l = fgets($fp, 515)) !== false) { $r .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; }
        return $r;
    };
    $ex = function ($c, $ok) use ($fp, $rd) {
        if ($c !== '') fwrite($fp, $c . "\r\n");
        $r = $rd();
        return in_array(substr($r, 0, 3), $ok, true);
    };
    $res = false;
    do {
        if (!$ex('', array('220'))) break;
        if (!$ex('EHLO sprechrunde', array('250'))) break;
        if (!$ssl && SMTP_STARTTLS) {
            if (!$ex('STARTTLS', array('220'))) break;
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) break;
            if (!$ex('EHLO sprechrunde', array('250'))) break;
        }
        if (SMTP_USER !== '') {
            if (!$ex('AUTH LOGIN', array('334'))) break;
            if (!$ex(base64_encode(SMTP_USER), array('334'))) break;
            if (!$ex(base64_encode(SMTP_PASS), array('235'))) break;
        }
        if (!$ex('MAIL FROM:<' . MAIL_FROM . '>', array('250'))) break;
        if (!$ex('RCPT TO:<' . $to . '>', array('250', '251'))) break;
        if (!$ex('DATA', array('354'))) break;
        $msg = $hdr . "To: <$to>\r\nSubject: $subj\r\nDate: " . date('r') . "\r\n\r\n" . $body;
        fwrite($fp, $msg . "\r\n.\r\n");
        if (!in_array(substr($rd(), 0, 3), array('250'), true)) break;
        $res = true;
        fwrite($fp, "QUIT\r\n");
    } while (false);
    @fclose($fp);
    return $res;
}

/* ---------- رموز التحقق (6 أرقام، صالحة 10 دقائق، 5 محاولات) ---------- */
function make_code($email, $type) {
    $d = db();
    $s = $d->prepare('SELECT sent FROM codes WHERE email=? AND type=?');
    $s->execute(array($email, $type));
    $r = $s->fetch();
    if ($r && time() - (int)$r['sent'] < 60) return null;   // منع الإرسال المتكرر
    $c = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $d->prepare('REPLACE INTO codes(email,type,h,exp,tries,sent) VALUES(?,?,?,?,0,?)')
      ->execute(array($email, $type, hash_hmac('sha256', $c, secret()), time() + 600, time()));
    return $c;
}
function mail_code($email, $code, $why) {
    $html = '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:16px;line-height:1.8">'
          . '<p>مرحباً في <b>Sprechrunde</b> 🇩🇪</p><p>' . $why . '</p>'
          . '<p style="font-size:32px;letter-spacing:8px;font-weight:bold;direction:ltr;text-align:center">' . $code . '</p>'
          . '<p>الرمز صالح لمدة 10 دقائق. إن لم تطلبه فتجاهل هذه الرسالة.</p></div>';
    if (!send_mail($email, 'رمز التحقق: ' . $code, $html))
        fail('mail', 'تعذر إرسال الإيميل. حاول لاحقاً.', 500);
}
function check_code($email, $type, $code) {
    $d = db();
    $s = $d->prepare('SELECT h,exp,tries FROM codes WHERE email=? AND type=?');
    $s->execute(array($email, $type));
    $r = $s->fetch();
    $bad = 'الرمز خاطئ أو انتهت صلاحيته.';
    if (!$r || (int)$r['exp'] < time()) fail('code', $bad);
    if ((int)$r['tries'] >= 5) {
        $d->prepare('DELETE FROM codes WHERE email=? AND type=?')->execute(array($email, $type));
        fail('code', 'تجاوزت عدد المحاولات. اطلب رمزاً جديداً.');
    }
    if (!preg_match('/^\d{6}$/', $code) || !hash_equals($r['h'], hash_hmac('sha256', $code, secret()))) {
        $d->prepare('UPDATE codes SET tries=tries+1 WHERE email=? AND type=?')->execute(array($email, $type));
        fail('code', $bad);
    }
    $d->prepare('DELETE FROM codes WHERE email=? AND type=?')->execute(array($email, $type));
}

/* ---------- الجلسات (كوكي HttpOnly) ---------- */
function cookie_path() { $p = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\'); return $p . '/'; }
function start_session($uid) {
    $t = bin2hex(random_bytes(32));
    $exp = time() + SESSION_DAYS * 86400;
    $d = db();
    $d->prepare('DELETE FROM sessions WHERE exp<?')->execute(array(time()));
    $d->prepare('INSERT INTO sessions(h,uid,exp) VALUES(?,?,?)')->execute(array(hash('sha256', $t), $uid, $exp));
    setcookie('sg_s', $t, array('expires' => $exp, 'path' => cookie_path(), 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax'));
}
function cur_user() {
    if (empty($_COOKIE['sg_s']) || !is_string($_COOKIE['sg_s'])) return null;
    $s = db()->prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.uid WHERE s.h=? AND s.exp>? AND u.verified=1');
    $s->execute(array(hash('sha256', $_COOKIE['sg_s']), time()));
    $u = $s->fetch();
    return $u ? $u : null;
}
function need_user() { $u = cur_user(); if (!$u) fail('auth', 'انتهت الجلسة. سجّل الدخول من جديد.', 401); return $u; }
function user_out($u) { return array('id' => (int)$u['id'], 'name' => $u['name'], 'level' => $u['level'], 'email' => $u['email']); }

/* ---------- نقطة الدخول ---------- */
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || (isset($_SERVER['HTTP_X_REQUESTED_WITH']) ? $_SERVER['HTTP_X_REQUESTED_WITH'] : '') !== 'sg')
    fail('bad', 'طلب غير صالح.', 400);

$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in)) $in = array();
$a = isset($_GET['a']) ? (string)$_GET['a'] : '';
$d = db();
$DUMMY = '$2y$10$' . str_repeat('a', 53);

switch ($a) {

case 'signup':
    throttle('su:' . ip(), 8, 3600);
    $name = trim(preg_replace('/\s+/u', ' ', isset($in['name']) ? (string)$in['name'] : ''));
    $len = mb_strlen($name, 'UTF-8');
    if ($len < 2 || $len > 20) fail('name', 'الاسم من حرفين إلى 20 حرفاً.');
    $email = v_email(isset($in['email']) ? $in['email'] : '');
    $pass = v_pass(isset($in['password']) ? $in['password'] : '');
    $level = v_level(isset($in['level']) ? $in['level'] : '');
    $d->prepare('DELETE FROM users WHERE verified=0 AND created<?')->execute(array(time() - 3600));
    $s = $d->prepare('SELECT id,verified FROM users WHERE email=?'); $s->execute(array($email)); $u = $s->fetch();
    if ($u && (int)$u['verified'] === 1) fail('exists', 'هذا الإيميل مسجّل مسبقاً. سجّل الدخول أو اختر «نسيت كلمة السر».', 409);
    $s = $d->prepare('SELECT id FROM users WHERE name_key=?'); $s->execute(array(nkey($name))); $n = $s->fetch();
    if ($n && (!$u || (int)$n['id'] !== (int)$u['id'])) fail('name', 'هذا الاسم مستعمل، اختر اسماً آخر.', 409);
    $hash = password_hash($pass, PASSWORD_DEFAULT);
    if ($u) {
        $d->prepare('UPDATE users SET name=?,name_key=?,level=?,pass=?,created=? WHERE id=?')
          ->execute(array($name, nkey($name), $level, $hash, time(), $u['id']));
    } else {
        $d->prepare('INSERT INTO users(email,name,name_key,level,pass,verified,created) VALUES(?,?,?,?,?,0,?)')
          ->execute(array($email, $name, nkey($name), $level, $hash, time()));
    }
    $c = make_code($email, 'signup');
    if ($c !== null) mail_code($email, $c, 'رمز تأكيد إيميلك لإنشاء الحساب:');
    out(array('ok' => true));

case 'resend':
    throttle('rs:' . ip(), 10, 3600);
    $email = v_email(isset($in['email']) ? $in['email'] : '');
    $s = $d->prepare('SELECT verified FROM users WHERE email=?'); $s->execute(array($email)); $u = $s->fetch();
    if ($u && (int)$u['verified'] === 0) {
        $c = make_code($email, 'signup');
        if ($c !== null) mail_code($email, $c, 'رمز تأكيد إيميلك لإنشاء الحساب:');
    }
    out(array('ok' => true));

case 'verify':
    throttle('vf:' . ip(), 20, 600);
    $email = v_email(isset($in['email']) ? $in['email'] : '');
    throttle('ve:' . $email, 10, 600);
    check_code($email, 'signup', isset($in['code']) ? (string)$in['code'] : '');
    $s = $d->prepare('SELECT id FROM users WHERE email=?'); $s->execute(array($email)); $u = $s->fetch();
    if (!$u) fail('code', 'الرمز خاطئ أو انتهت صلاحيته.');
    $d->prepare('UPDATE users SET verified=1 WHERE id=?')->execute(array($u['id']));
    start_session((int)$u['id']);
    out(array('ok' => true));

case 'login':
    throttle('li:' . ip(), 20, 600);
    $email = v_email(isset($in['email']) ? $in['email'] : '');
    throttle('le:' . $email, 8, 600);
    $pass = isset($in['password']) ? (string)$in['password'] : '';
    $s = $d->prepare('SELECT * FROM users WHERE email=?'); $s->execute(array($email)); $u = $s->fetch();
    $ok = password_verify($pass, $u ? $u['pass'] : $DUMMY);
    if (!$u || !$ok) fail('login', 'الإيميل أو كلمة السر غير صحيحة.', 401);
    if ((int)$u['verified'] !== 1) {
        $c = make_code($email, 'signup');
        if ($c !== null) mail_code($email, $c, 'رمز تأكيد إيميلك:');
        fail('unverified', 'إيميلك غير مؤكَّد. أرسلنا لك رمزاً جديداً.', 403);
    }
    start_session((int)$u['id']);
    out(array('ok' => true));

case 'forgot':
    throttle('fg:' . ip(), 8, 3600);
    $email = v_email(isset($in['email']) ? $in['email'] : '');
    throttle('fe:' . $email, 5, 3600);
    $s = $d->prepare('SELECT verified FROM users WHERE email=?'); $s->execute(array($email)); $u = $s->fetch();
    if ($u && (int)$u['verified'] === 1) {
        $c = make_code($email, 'reset');
        if ($c !== null) mail_code($email, $c, 'رمز استعادة كلمة السر:');
    }
    out(array('ok' => true));   // نفس الرد دائماً حتى لا يُكشف إن كان الإيميل مسجّلاً

case 'reset':
    throttle('rt:' . ip(), 20, 600);
    $email = v_email(isset($in['email']) ? $in['email'] : '');
    throttle('re:' . $email, 10, 600);
    $pass = v_pass(isset($in['password']) ? $in['password'] : '');
    check_code($email, 'reset', isset($in['code']) ? (string)$in['code'] : '');
    $s = $d->prepare('SELECT id FROM users WHERE email=?'); $s->execute(array($email)); $u = $s->fetch();
    if (!$u) fail('code', 'الرمز خاطئ أو انتهت صلاحيته.');
    $d->prepare('UPDATE users SET pass=?,verified=1 WHERE id=?')->execute(array(password_hash($pass, PASSWORD_DEFAULT), $u['id']));
    $d->prepare('DELETE FROM sessions WHERE uid=?')->execute(array($u['id']));   // تسجيل الخروج من كل الأجهزة
    start_session((int)$u['id']);
    out(array('ok' => true));

case 'me':
    $u = need_user();
    out(array('ok' => true, 'user' => user_out($u), 'data' => $u['data'] ? $u['data'] : null, 'ts' => (int)$u['ts']));

case 'save':
    $u = need_user();
    throttle('sv:' . $u['id'], 120, 600);
    $json = isset($in['data']) && is_string($in['data']) ? $in['data'] : '';
    if (strlen($json) > 3000000) fail('big', 'حجم البيانات كبير جداً.', 413);
    $chk = json_decode($json, true);   // نتحقق فقط، ونحفظ النص الأصلي كما هو
    if (!is_array($chk) || !isset($chk['members']) || !is_array($chk['members'])) fail('bad', 'بيانات غير صالحة.');
    $ts = isset($in['ts']) ? (int)$in['ts'] : 0;
    if ($ts < (int)$u['ts']) out(array('ok' => true, 'stale' => true));   // لا نكتب نسخة أقدم فوق أحدث
    $d->prepare('UPDATE users SET data=?,ts=?,level=? WHERE id=?')
      ->execute(array($json, $ts, v_level(isset($in['level']) ? $in['level'] : $u['level']), $u['id']));
    out(array('ok' => true));

case 'logout':
    if (!empty($_COOKIE['sg_s']) && is_string($_COOKIE['sg_s']))
        $d->prepare('DELETE FROM sessions WHERE h=?')->execute(array(hash('sha256', $_COOKIE['sg_s'])));
    setcookie('sg_s', '', array('expires' => time() - 3600, 'path' => cookie_path(), 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax'));
    out(array('ok' => true));

default:
    fail('bad', 'طلب غير صالح.', 404);
}
