<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

// Simple admin check - NO REDIRECT LOOPS
$is_admin = false;
if (isset($_SESSION['user_id']) && isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    $is_admin = true;
} else {
    // Check database directly
    if (isset($_SESSION['user_id'])) {
        try {
            $stmt = db()->prepare("SELECT is_admin FROM users WHERE id = ?");
            $stmt->execute([$_SESSION['user_id']]);
            $user = $stmt->fetch();
            if ($user && $user['is_admin'] == 1) {
                $_SESSION['is_admin'] = true;
                $is_admin = true;
            }
        } catch (Exception $e) {}
    }
}

// If not admin, show login form instead of redirecting
if (!$is_admin) {
    ?>
    <!DOCTYPE html>
    <html>
    <head>
        <title>Admin Login</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0;
                padding: 20px;
            }
            .login-box {
                background: white;
                border-radius: 20px;
                padding: 40px;
                width: 100%;
                max-width: 400px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            }
            .login-box h2 { text-align: center; margin-bottom: 30px; }
            .form-group { margin-bottom: 20px; }
            .form-group input {
                width: 100%;
                padding: 12px;
                border: 1px solid #ddd;
                border-radius: 8px;
                font-size: 14px;
            }
            .btn {
                width: 100%;
                padding: 12px;
                background: linear-gradient(135deg, #667eea, #764ba2);
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 16px;
                cursor: pointer;
            }
            .error { color: red; margin-bottom: 15px; text-align: center; }
        </style>
    </head>
    <body>
        <div class="login-box">
            <h2>Admin Login</h2>
            <?php if (isset($_GET['error'])): ?>
                <div class="error">Invalid credentials</div>
            <?php endif; ?>
            <form method="POST" action="login.php">
                <div class="form-group">
                    <input type="email" name="email" placeholder="Admin Email" required>
                </div>
                <div class="form-group">
                    <input type="password" name="password" placeholder="Password" required>
                </div>
                <button type="submit" class="btn">Login to Admin Panel</button>
            </form>
        </div>
    </body>
    </html>
    <?php
    exit;
}

// Get statistics
$total_users = 0;
$total_tools = 0;
$total_usage = 0;

try {
    $total_users = db()->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $total_tools = db()->query("SELECT COUNT(*) FROM tools")->fetchColumn();
    $total_usage = db()->query("SELECT COUNT(*) FROM usage_logs")->fetchColumn();
} catch (Exception $e) {}

$page_title = 'Admin Dashboard';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $page_title; ?></title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; flex-direction: column; min-height: 100vh; }
        .admin-content { display: flex; flex: 1; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; position: fixed; height: 100vh; overflow-y: auto; }
        .sidebar-header { padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); text-align: center; }
        .sidebar-nav a { display: flex; align-items: center; gap: 12px; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; transition: all 0.3s; }
        .sidebar-nav a:hover, .sidebar-nav a.active { background: rgba(255,255,255,0.1); color: white; }
        .admin-main { flex: 1; margin-left: 280px; padding: 20px; min-height: calc(100vh - 80px); }
        .admin-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .stat-card { background: white; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .stat-icon { width: 60px; height: 60px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 28px; color: white; }
        .stat-icon.blue { background: #3b82f6; }
        .stat-icon.green { background: #10b981; }
        .stat-icon.purple { background: #8b5cf6; }
        .stat-info h3 { font-size: 28px; margin-bottom: 5px; }
        .stat-info p { color: #666; }
        .recent-section { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        th { background: #f8f9fa; }
        
        /* Footer Bar Styles */
        .admin-footer {
            background: #1f2937;
            color: #94a3b8;
            padding: 20px 0;
            margin-left: 280px;
            border-top: 1px solid #374151;
        }
        .footer-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
        }
        .footer-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 20px;
        }
        .footer-links {
            display: flex;
            gap: 30px;
            align-items: center;
            flex-wrap: wrap;
        }
        .footer-links a {
            color: #94a3b8;
            text-decoration: none;
            transition: color 0.3s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .footer-links a:hover {
            color: #667eea;
        }
        .footer-contact {
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
        }
        .footer-contact span {
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .footer-contact i {
            color: #667eea;
        }
        .footer-copyright {
            font-size: 13px;
        }
        @media (max-width: 768px) {
            .admin-sidebar { transform: translateX(-100%); }
            .admin-main { margin-left: 0; }
            .admin-footer { margin-left: 0; }
            .footer-content { flex-direction: column; text-align: center; }
            .footer-links { justify-content: center; }
            .footer-contact { justify-content: center; }
        }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <div class="admin-content">
            <aside class="admin-sidebar">
                <div class="sidebar-header"><h3><i class="fas fa-crown"></i> PDF Tools Admin</h3></div>
                <nav class="sidebar-nav">
                    <a href="index.php"><i class="fas fa-dashboard"></i> Dashboard</a>
                    <a href="settings.php"><i class="fas fa-cog"></i> Settings</a>
                    <a href="tools.php"><i class="fas fa-tools"></i> Tools</a>
                    <a href="blog.php"><i class="fas fa-blog"></i> Blog</a>
                    <a href="pages.php"><i class="fas fa-file-alt"></i> Pages</a>
                    <a href="users.php"><i class="fas fa-users"></i> Users</a>
                    <a href="faq.php"><i class="fas fa-question-circle"></i> FAQ</a>
                    <a href="../logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </nav>
            </aside>
            <main class="admin-main">
                <div class="admin-header">
                    <h1>Dashboard</h1>
                    <div><?php echo $_SESSION['user_name'] ?? 'Admin'; ?></div>
                </div>
                <div class="stats-grid">
                    <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-users"></i></div><div class="stat-info"><h3><?php echo number_format($total_users); ?></h3><p>Total Users</p></div></div>
                    <div class="stat-card"><div class="stat-icon green"><i class="fas fa-tools"></i></div><div class="stat-info"><h3><?php echo $total_tools; ?></h3><p>Total Tools</p></div></div>
                    <div class="stat-card"><div class="stat-icon purple"><i class="fas fa-chart-line"></i></div><div class="stat-info"><h3><?php echo number_format($total_usage); ?></h3><p>Total Usage</p></div></div>
                </div>
                <div class="recent-section">
                    <h3>Quick Links</h3>
                    <p>Use the sidebar to navigate to different sections.</p>
                </div>
            </main>
        </div>
        
        <!-- Footer Bar -->
        <footer class="admin-footer">
            <div class="footer-container">
                <div class="footer-content">
                    <div class="footer-copyright">
                        <i class="fas fa-copyright"></i> <?php echo date('Y'); ?> PDF Tools SaaS. All rights reserved.
                    </div>
                    <div class="footer-links">
                        <a href="<?php echo SITE_URL; ?>"><i class="fas fa-home"></i> Home</a>
                        <a href="https://codesterra.com" target="_blank"><i class="fas fa-code"></i> CodesTerra</a>
                        <a href="https://codesterra.com/contact/" target="_blank"><i class="fas fa-headset"></i> Support</a>
                    </div>
                    <div class="footer-contact">
                        <span><i class="fab fa-whatsapp"></i> +92 306 3222200</span>
                        <span><i class="fas fa-envelope"></i> admin@codesterra.com</span>
                    </div>
                </div>
            </div>
        </footer>
    </div>
</body>
</html>