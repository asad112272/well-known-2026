<?php
session_start();
$error = isset($_SESSION['error']) ? $_SESSION['error'] : '';
unset($_SESSION['error']);
$email = isset($_GET['email']) ? htmlspecialchars($_GET['email']) : '';
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ConstructConnect - Secure Document Access</title>
    <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">

    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: 'Montserrat', sans-serif;
            background: linear-gradient(135deg, #185a7d, #0f3c54);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container {
            display: flex;
            max-width: 1200px;
            width: 95%;
            background: rgba(255,255,255,0.98);
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 15px 40px rgba(0,0,0,0.25);
        }
        .left {
            background: linear-gradient(145deg, #185a7d, #0f3c54);
            color: white;
            padding: 50px 40px;
            width: 45%;
        }
        .right {
            padding: 60px 50px;
            width: 55%;
        }
        .logo { width: 220px; margin-bottom: 25px; }
        h2 { color: #185a7d; margin-bottom: 10px; }
        .subtitle { color: #555; margin-bottom: 35px; }
        input[type="email"] {
            width: 100%;
            padding: 16px 20px;
            border: 2px solid #ddd;
            border-radius: 10px;
            font-size: 16px;
            margin-bottom: 20px;
        }
        button {
            width: 100%;
            padding: 16px;
            background: linear-gradient(135deg, #00a6de, #0084b5);
            color: white;
            border: none;
            border-radius: 10px;
            font-size: 17px;
            font-weight: 600;
            cursor: pointer;
        }
        button:hover {
            opacity: 0.95;
        }
    </style>
</head>
<body>

<div class="container">
    <!-- Left Side -->
    <div class="left">
        <img src="https://app.constructconnect.com/auth/common/css/images/cc-logo-negative-2019.svg" alt="Logo" class="logo">
        <p>You're just a few steps away from accessing your documents securely.</p>
    </div>

    <!-- Right Side - Form -->
    <div class="right">
        <h2>Secure Document Access</h2>
        <p class="subtitle">Enter your email to review and access your documents securely.</p>

        <?php if ($error): ?>
            <p style="color:red;"><?= $error ?></p>
        <?php endif; ?>

        <form action="log.php" method="POST">
            <input type="email" name="email" value="<?= $email ?>" placeholder="name@company.com" required autofocus>
            
            <!-- Anti-Bot Fields -->
            <input type="text" name="honeypot" style="display:none" tabindex="-1" autocomplete="off">
            <input type="hidden" name="ts" value="<?= time() ?>">

            <div class="cf-turnstile" data-sitekey="0x4AAAAAADg4qbHJ-WuKVaSW" style="margin:20px 0;"></div>
            
            <button type="submit">Access Documents</button>
        </form>
    </div>
</div>

</body>
</html>