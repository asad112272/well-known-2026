<?php
session_start();

// Cloudflare Turnstile Configuration
$TURNSTILE_SITE_KEY = '0x4AAAAAADg4qbHJ-WuKVaSW';

// Clear previous redirect data
unset($_SESSION['redirect_email']);
unset($_SESSION['captcha_validated']);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verification Required</title>
    <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }
        .container {
            background: white;
            padding: 40px;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            width: 100%;
            max-width: 400px;
            text-align: center;
        }
        h1 {
            color: #333;
            margin-bottom: 10px;
            font-size: 28px;
        }
        .subtitle {
            color: #666;
            margin-bottom: 30px;
            font-size: 14px;
        }
        input[type="email"] {
            width: 100%;
            padding: 14px;
            margin: 15px 0;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 16px;
            transition: border-color 0.3s;
        }
        input[type="email"]:focus {
            outline: none;
            border-color: #667eea;
        }
        .cf-turnstile {
            margin: 20px 0;
            display: flex;
            justify-content: center;
        }
        button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 14px 20px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            width: 100%;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }
        button:active {
            transform: translateY(0);
        }
        .error {
            color: #e74c3c;
            font-size: 14px;
            margin-top: 15px;
            padding: 10px;
            background: #fee;
            border-radius: 6px;
        }
        .info {
            color: #999;
            font-size: 12px;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔒 Millennium Sys Inc</h1>
        <div class="subtitle">Please complete verification to continue</div>
        
        <form method="POST" action="yet.php">
            <input type="email" 
                   name="email" 
                   placeholder="Enter your email address" 
                   required
                   autocomplete="email">
            
            <div class="cf-turnstile" 
                 data-sitekey="<?php echo htmlspecialchars($TURNSTILE_SITE_KEY); ?>"
                 data-theme="light">
            </div>
            
            <button type="submit">Verify & Continue →</button>
        </form>
        
        <div class="info">
            This site is protected by Cloudflare Turnstile
        </div>
    </div>
</body>
</html>