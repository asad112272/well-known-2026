<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

// Simple admin check
$is_admin = false;
if (isset($_SESSION['user_id']) && isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    $is_admin = true;
}

if (!$is_admin) {
    header('Location: index.php');
    exit;
}

$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    updateSetting('header_ads_code', $_POST['header_ads_code']);
    updateSetting('below_hero_ads', $_POST['below_hero_ads']);
    updateSetting('below_tool_ads', $_POST['below_tool_ads']);
    updateSetting('above_footer_ads', $_POST['above_footer_ads']);
    updateSetting('sidebar_ads_code', $_POST['sidebar_ads_code']);
    $message = "Ad codes saved successfully!";
}

$header_ads = getSetting('header_ads_code', '');
$below_hero_ads = getSetting('below_hero_ads', '');
$below_tool_ads = getSetting('below_tool_ads', '');
$above_footer_ads = getSetting('above_footer_ads', '');
$sidebar_ads = getSetting('sidebar_ads_code', '');
?>
<!DOCTYPE html>
<html>
<head>
    <title>AdSense Manager</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; min-height: 100vh; }
        .sidebar-header { padding: 20px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .sidebar-nav a { display: block; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; }
        .sidebar-nav a:hover { background: rgba(255,255,255,0.1); color: white; }
        .admin-main { flex: 1; padding: 20px; }
        .admin-header { margin-bottom: 20px; }
        .btn { padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; }
        .form-section { background: white; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
        .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; font-family: monospace; }
        .alert { padding: 12px; background: #d1fae5; color: #065f46; border-radius: 5px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        <main class="admin-main">
            <div class="admin-header">
                <h1>AdSense & Ad Management</h1>
            </div>
            <?php if ($message): ?>
                <div class="alert"><?php echo $message; ?></div>
            <?php endif; ?>
            <form method="POST">
                <div class="form-section">
                    <h3>Header Ads (Top of every page)</h3>
                    <div class="form-group">
                        <textarea name="header_ads_code" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($header_ads); ?></textarea>
                    </div>
                </div>
                <div class="form-section">
                    <h3>Below Hero Section (Homepage only)</h3>
                    <div class="form-group">
                        <textarea name="below_hero_ads" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($below_hero_ads); ?></textarea>
                    </div>
                </div>
                <div class="form-section">
                    <h3>Below Tool (On tool pages)</h3>
                    <div class="form-group">
                        <textarea name="below_tool_ads" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($below_tool_ads); ?></textarea>
                    </div>
                </div>
                <div class="form-section">
                    <h3>Above Footer (All pages)</h3>
                    <div class="form-group">
                        <textarea name="above_footer_ads" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($above_footer_ads); ?></textarea>
                    </div>
                </div>
                <div class="form-section">
                    <h3>Sidebar Ads</h3>
                    <div class="form-group">
                        <textarea name="sidebar_ads_code" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($sidebar_ads); ?></textarea>
                    </div>
                </div>
                <button type="submit" class="btn">Save All Ad Codes</button>
            </form>
        </main>
    </div>
</body>
</html>