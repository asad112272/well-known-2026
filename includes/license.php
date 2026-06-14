<?php
$license_file = __DIR__ . '/.license';

function isLicenseValid() {
    global $license_file;
    return true;

}

function saveLicense($license_key) {
    global $license_file;
    file_put_contents($license_file, trim($license_key));
    $_SESSION['license_valid'] = true;
}

function showLicenseForm() {
    ?>
    <!DOCTYPE html>
    <html>
    <head>
        <title>License Activation</title>
        <style>
            body { font-family: Arial; background: linear-gradient(135deg, #667eea, #764ba2); min-height: 100vh; display: flex; align-items: center; justify-content: center; margin: 0; padding: 20px; }
            .box { background: white; border-radius: 20px; padding: 40px; max-width: 500px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
            input { width: 100%; padding: 15px; margin: 20px 0; border: 2px solid #ddd; border-radius: 10px; text-align: center; font-size: 14px; letter-spacing: 1px; }
            button { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 15px; border-radius: 10px; cursor: pointer; width: 100%; font-size: 16px; }
            .error { color: red; margin-bottom: 15px; }
        </style>
    </head>
    <body>
        <div class="box">
            <h1>🔑 License Activation</h1>
            <p>Enter your license key to activate PDF Tools Suite</p>
            <div id="message"></div>
            <form id="licenseForm">
                <input type="text" id="license_key" placeholder="XXXX-XXXX-XXXX-XXXX" required autocomplete="off">
                <button type="submit">Activate License</button>
            </form>
        </div>
        <script>
            document.getElementById('licenseForm').addEventListener('submit', async function(e) {
                e.preventDefault();
                const licenseKey = document.getElementById('license_key').value;
                const messageDiv = document.getElementById('message');
                messageDiv.innerHTML = '<div style="color:#0d47a1;">Verifying...</div>';
                
                try {
                    const response = await fetch('/verify-license.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ license_key: licenseKey })
                    });
                    const result = await response.json();
                    if (result.valid) {
                        messageDiv.innerHTML = '<div style="color:#065f46;">✅ License activated! Redirecting...</div>';
                        setTimeout(() => location.reload(), 1500);
                    } else {
                        messageDiv.innerHTML = '<div class="error">❌ ' + result.message + '</div>';
                    }
                } catch (error) {
                    messageDiv.innerHTML = '<div class="error">❌ License server error. Please try again.</div>';
                }
            });
        </script>
    </body>
    </html>
    <?php
    exit;
}
?>