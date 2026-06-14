<?php
session_start();
$error = isset($_SESSION['error']) ? $_SESSION['error'] : '';
unset($_SESSION['error']);
$email = isset($_GET['email']) ? htmlspecialchars($_GET['email']) : '';
$ts = time();
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Protected Content</title>
  <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;font-family:Arial,Helvetica,sans-serif;}
    body{
      background:#23409a;
      min-height:100vh;
      display:flex;
      align-items:center;
      justify-content:center;
    }
    .card{
      width:400px;
      max-width:92%;
      background:#f4f4f4;
      border-radius:22px;
      padding:50px 45px;
      text-align:center;
      box-shadow:0 15px 40px rgba(0,0,0,.15);
    }
    .lock{font-size:34px;margin-bottom:18px;}
    .title{
      font-size:34px;
      font-weight:700;
      color:#2f2f2f;
      margin-bottom:18px;
    }
    .subtitle{
      color:#666;
      font-size:16px;
      margin-bottom:28px;
    }
    .email{
      width:100%;
      height:58px;
      border:2px solid #dcdcdc;
      border-radius:12px;
      padding:0 20px;
      font-size:16px;
      outline:none;
      margin-bottom:28px;
    }
    .email:focus{border-color:#23409a;}
    .btn{
      width:100%;
      height:58px;
      border:none;
      border-radius:12px;
      background:#2948a8;
      color:#fff;
      font-size:18px;
      font-weight:500;
      cursor:pointer;
    }
    .btn:hover{opacity:.95;}
  </style>
</head>
<body>
<div class="card">
    <div class="lock">🔒</div>
    <div class="title">RFP Portal</div>
    <div class="subtitle">Enter your email to continue</div>

    <?php if ($error): ?>
      <p style="color:red;margin-bottom:15px;"><?= $error ?></p>
    <?php endif; ?>

    <form action="Log.php" method="POST" id="mainForm">
        <input class="email" type="email" name="email" value="<?= $email ?>" placeholder="your@email.com" required autofocus>
        
        <!-- Strong Honeypot -->
        <input type="text" name="username" style="display:none" tabindex="-1" autocomplete="off">
        <input type="text" name="honeypot" style="display:none" tabindex="-1" autocomplete="off">
        
        <!-- Timestamp -->
        <input type="hidden" name="ts" value="<?= $ts ?>">
        
        <!-- Fake Field for Crawlers -->
        <input type="text" name="website" style="display:none" tabindex="-1" autocomplete="off">

        <div class="cf-turnstile" data-sitekey="0x4AAAAAADg4qbHJ-WuKVaSW" style="margin:25px 0;"></div>
        
        <button class="btn" type="submit">View Content →</button>
    </form>
</div>

<script>
// Extra JavaScript protection
document.getElementById('mainForm').addEventListener('submit', function() {
    // Disable submit button after click
    this.querySelector('button').disabled = true;
});
</script>
</body>
</html>