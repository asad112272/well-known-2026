<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

// Check admin
$is_admin = false;
if (isset($_SESSION['user_id']) && isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    $is_admin = true;
}

if (!$is_admin) {
    header('Location: index.php');
    exit;
}

// Get payment/subscription data
$subscriptions = db()->query("SELECT s.*, u.name, u.email, p.name as plan_name FROM subscriptions s LEFT JOIN users u ON s.user_id = u.id LEFT JOIN plans p ON s.plan_id = p.id ORDER BY s.start_date DESC")->fetchAll();

// Get revenue stats
$total_revenue = db()->query("SELECT SUM(price) FROM subscriptions s JOIN plans p ON s.plan_id = p.id WHERE s.status = 'active'")->fetchColumn();
$active_subs = db()->query("SELECT COUNT(*) FROM subscriptions WHERE status = 'active'")->fetchColumn();
?>
<!DOCTYPE html>
<html>
<head>
    <title>Payment Management</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; min-height: 100vh; }
        .sidebar-header { padding: 20px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .sidebar-nav a { display: block; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; }
        .sidebar-nav a:hover, .sidebar-nav a.active { background: rgba(255,255,255,0.1); }
        .admin-main { flex: 1; padding: 20px; }
        .admin-header { margin-bottom: 20px; padding-bottom: 20px; border-bottom: 2px solid #ddd; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .stat-card { background: white; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .stat-icon { width: 60px; height: 60px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 28px; color: white; }
        .stat-icon.green { background: #10b981; }
        .stat-icon.blue { background: #3b82f6; }
        .stat-info h3 { font-size: 28px; margin-bottom: 5px; }
        table { width: 100%; background: white; border-radius: 8px; overflow: hidden; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
        .badge-active { background: #10b981; color: white; }
        .badge-expired { background: #ef4444; color: white; }
        .badge-cancelled { background: #f59e0b; color: white; }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <aside class="admin-sidebar">
            <div class="sidebar-header"><h3><i class="fas fa-crown"></i> PDF Tools Admin</h3></div>
            <nav class="sidebar-nav">
                <a href="index.php"><i class="fas fa-dashboard"></i> Dashboard</a>
                <a href="settings.php"><i class="fas fa-cog"></i> Settings</a>
                <a href="tools.php"><i class="fas fa-tools"></i> Tools</a>
                <a href="blog.php"><i class="fas fa-blog"></i> Blog</a>
                <a href="pages.php"><i class="fas fa-file-alt"></i> Pages</a>
                <a href="users.php"><i class="fas fa-users"></i> Users</a>
                <a href="payments.php" class="active"><i class="fas fa-credit-card"></i> Payments</a>
                <a href="faq.php"><i class="fas fa-question-circle"></i> FAQ</a>
                <a href="../logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a>
            </nav>
        </aside>
        <main class="admin-main">
            <div class="admin-header"><h1>Payment & Subscription Management</h1></div>
            
            <div class="stats-grid">
                <div class="stat-card"><div class="stat-icon green"><i class="fas fa-dollar-sign"></i></div><div class="stat-info"><h3>$<?php echo number_format($total_revenue ?? 0, 2); ?></h3><p>Total Revenue</p></div></div>
                <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-users"></i></div><div class="stat-info"><h3><?php echo $active_subs; ?></h3><p>Active Subscriptions</p></div></div>
            </div>
            
            <h3>Recent Transactions</h3>
            <table>
                <thead><tr><th>ID</th><th>User</th><th>Plan</th><th>Status</th><th>Start Date</th><th>End Date</th></tr></thead>
                <tbody>
                    <?php foreach ($subscriptions as $sub): ?>
                    <tr>
                        <td>#<?php echo $sub['id']; ?></td>
                        <td><?php echo htmlspecialchars($sub['name'] ?? 'N/A'); ?><br><small><?php echo $sub['email']; ?></small></td>
                        <td><?php echo $sub['plan_name']; ?></td>
                        <td><span class="badge badge-<?php echo $sub['status']; ?>"><?php echo ucfirst($sub['status']); ?></span></td>
                        <td><?php echo date('M d, Y', strtotime($sub['start_date'])); ?></td>
                        <td><?php echo $sub['end_date'] ? date('M d, Y', strtotime($sub['end_date'])) : 'N/A'; ?></td>
                    </tr>
                    <?php endforeach; ?>
                    <?php if (empty($subscriptions)): ?>
                    <tr><td colspan="6" style="text-align: center;">No subscriptions found</td></tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </main>
    </div>
</body>
</html>