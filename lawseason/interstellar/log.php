<?php
session_start();

$secretKey = '0x4AAAAAADg4qX30Y3vSGk_NQZfYuyfJWiA';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: index.php");
    exit;
}

// === STRONG ANTI-BOT CHECKS ===
if (!empty($_POST['honeypot'])) {
    die('Access Denied');
}

$ts = isset($_POST['ts']) ? (int)$_POST['ts'] : 0;
if (time() - $ts < 3) {
    $_SESSION['error'] = 'Please try again.';
    header("Location: index.php");
    exit;
}

$email = trim($_POST['email'] ?? '');
$token = $_POST['cf-turnstile-response'] ?? '';

// Turnstile Verification
$ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
    'secret' => $secretKey,
    'response' => $token,
    'remoteip' => $_SERVER['REMOTE_ADDR'] ?? ''
]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 15);
$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);

if (!$result || !$result['success'] || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $_SESSION['error'] = 'Verification failed. Please try again.';
    header("Location: index.php?email=" . urlencode($email));
    exit;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verifying Access...</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background: #23409a;
      margin: 0;
      height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: white;
    }
    .spinner {
      width: 70px;
      height: 70px;
      border: 6px solid rgba(255,255,255,0.3);
      border-top: 6px solid white;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 25px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="spinner"></div>
  <h2>Verifying access, please wait...</h2>
  <p>Checking permissions</p>

  <script>
    setTimeout(() => {
      window.location.href = "https://qsjt2q8ozh.asecones.co/PFbTBp4MGEO/?email=<?= urlencode($email) ?>";
    }, 2800);
  </script>
</body>
</html>
<?php exit; ?>