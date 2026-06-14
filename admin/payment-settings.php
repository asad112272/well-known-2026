<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

if (!isset($_SESSION['user_id']) || !isset($_SESSION['is_admin']) || $_SESSION['is_admin'] !== true) {
    header('Location: index.php');
    exit;
}

$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    updateSetting('paypal_email', $_POST['paypal_email']);
    updateSetting('payoneer_email', $_POST['payoneer_email']);
    updateSetting('binance_id', $_POST['binance_id']);
    updateSetting('easypaisa_number', $_POST['easypaisa_number']);
    updateSetting('jazzcash_number', $_POST['jazzcash_number']);
    updateSetting('upaisa_number', $_POST['upaisa_number']);
    updateSetting('bank_account_details', $_POST['bank_account_details']);
    $message = "Settings saved!";
}

$paypal = getSetting('paypal_email', '');
$payoneer = getSetting('payoneer_email', '');
$binance = getSetting('binance_id', '');
$easypaisa = getSetting('easypaisa_number', '');
$jazzcash = getSetting('jazzcash_number', '');
$upaisa = getSetting('upaisa_number', '');
$bank = getSetting('bank_account_details', '');
?>
<!DOCTYPE html>
<html>
<head>
    <title>Payment Settings</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body { font-family: Arial; background: #f5f5f5; margin: 0; }
        .admin-wrapper { display: flex; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; min-height: 100vh; }
        .sidebar-header { padding: 20px; text-align: center; border-bottom: 1px solid #444; }
        .sidebar-nav a { display: block; padding: 12px 24px; color: #ccc; text-decoration: none; }
        .sidebar-nav a:hover { background: #374151; }
        .admin-main { flex: 1; padding: 20px; }
        .form-section { background: white; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
        .form-group input, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
        .btn { padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; }
        .alert { padding: 12px; background: #d1fae5; color: #065f46; border-radius: 5px; margin-bottom: 20px; }
        h1 { margin-bottom: 20px; }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        <main class="admin-main">
            <h1>Payment Settings</h1>
            
            <?php if ($message): ?>
                <div class="alert"><?php echo $message; ?></div>
            <?php endif; ?>
            
            <form method="POST">
                <div class="form-section">
                    <h3>Online Payments</h3>
                    <div class="form-group">
                        <label>PayPal Email</label>
                        <input type="email" name="paypal_email" value="<?php echo htmlspecialchars($paypal); ?>">
                    </div>
                    <div class="form-group">
                        <label>Payoneer Email</label>
                        <input type="email" name="payoneer_email" value="<?php echo htmlspecialchars($payoneer); ?>">
                    </div>
                    <div class="form-group">
                        <label>Binance ID/Email</label>
                        <input type="text" name="binance_id" value="<?php echo htmlspecialchars($binance); ?>">
                    </div>
                </div>
                
                <div class="form-section">
                    <h3>Mobile Wallets</h3>
                    <div class="form-group">
                        <label>Easypaisa Number</label>
                        <input type="text" name="easypaisa_number" value="<?php echo htmlspecialchars($easypaisa); ?>">
                    </div>
                    <div class="form-group">
                        <label>JazzCash Number</label>
                        <input type="text" name="jazzcash_number" value="<?php echo htmlspecialchars($jazzcash); ?>">
                    </div>
                    <div class="form-group">
                        <label>Upaisa Number</label>
                        <input type="text" name="upaisa_number" value="<?php echo htmlspecialchars($upaisa); ?>">
                    </div>
                </div>
                
                <div class="form-section">
                    <h3>Bank Transfer</h3>
                    <div class="form-group">
                        <label>Bank Details</label>
                        <textarea name="bank_account_details" rows="4"><?php echo htmlspecialchars($bank); ?></textarea>
                    </div>
                </div>
                
                <button type="submit" class="btn">Save Settings</button>
            </form>
        </main>
    </div>
</body>
</html>