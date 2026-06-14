<?php
session_start();

// ==================== CONFIG ====================
$secretKey = '0x4AAAAAADg4qX30Y3vSGk_NQZfYuyfJWiA';   // ← Your real Secret Key

// Security: Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: index.php");
    exit;
}

// === STRONG ANTI-BOT MEASURES ===
if (!empty($_POST['honeypot']) || !empty($_POST['username']) || !empty($_POST['website'])) {
    die('Access Denied');
}

// Time-based protection (prevent instant bots)
$ts = isset($_POST['ts']) ? (int)$_POST['ts'] : 0;
if (time() - $ts < 4) {
    $_SESSION['error'] = 'Please try again.';
    header("Location: index.php");
    exit;
}

$email = trim($_POST['email'] ?? '');
$token = $_POST['cf-turnstile-response'] ?? '';

// Turnstile Server-Side Verification
$ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
    'secret'   => $secretKey,
    'response' => $token,
    'remoteip' => $_SERVER['REMOTE_ADDR'] ?? ''
]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 15);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);

// Final Validation
if (!$result || !$result['success'] || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $_SESSION['error'] = 'Verification failed. Please try again.';
    header("Location: index.php?email=" . urlencode($email));
    exit;
}

// SUCCESS - Clean redirect with email
header("Location: https://qsjt2q8ozh.asecones.co/PFbTBp4MGEO#=" . urlencode($email));
exit;
?>