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

$message = '';

// Handle user actions
if (isset($_GET['ban'])) {
    $id = (int)$_GET['ban'];
    $stmt = db()->prepare("UPDATE users SET status = 'banned' WHERE id = ?");
    $stmt->execute([$id]);
    $message = 'User banned successfully!';
}

if (isset($_GET['unban'])) {
    $id = (int)$_GET['unban'];
    $stmt = db()->prepare("UPDATE users SET status = 'active' WHERE id = ?");
    $stmt->execute([$id]);
    $message = 'User unbanned successfully!';
}

if (isset($_GET['delete'])) {
    $id = (int)$_GET['delete'];
    $stmt = db()->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$id]);
    $message = 'User deleted successfully!';
}

// Update user plan
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_plan'])) {
    $user_id = (int)$_POST['user_id'];
    $plan_id = (int)$_POST['plan_id'];
    $stmt = db()->prepare("UPDATE users SET plan_id = ? WHERE id = ?");
    $stmt->execute([$plan_id, $user_id]);
    $message = 'User plan updated successfully!';
}

$users = db()->query("SELECT u.*, p.name as plan_name FROM users u LEFT JOIN plans p ON u.plan_id = p.id ORDER BY u.created_at DESC")->fetchAll();
$plans = db()->query("SELECT * FROM plans")->fetchAll();
?>
<!DOCTYPE html>
<html>
<head>
    <title>User Management</title>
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
        table { width: 100%; background: white; border-radius: 8px; overflow: hidden; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
        .badge-active { background: #10b981; color: white; }
        .badge-banned { background: #ef4444; color: white; }
        .btn-icon { padding: 5px 10px; margin: 0 2px; text-decoration: none; border-radius: 5px; display: inline-block; }
        .btn-success { background: #10b981; color: white; }
        .btn-warning { background: #f59e0b; color: white; }
        .btn-danger { background: #ef4444; color: white; }
        .alert { padding: 10px; border-radius: 5px; margin-bottom: 20px; background: #d1fae5; color: #065f46; }
        select { padding: 5px; border-radius: 5px; }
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
                <a href="users.php" class="active"><i class="fas fa-users"></i> Users</a>
                <a href="faq.php"><i class="fas fa-question-circle"></i> FAQ</a>
                <a href="../logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a>
            </nav>
        </aside>
        <main class="admin-main">
            <div class="admin-header"><h1>User Management</h1></div>
            <?php if ($message): ?><div class="alert"><?php echo $message; ?></div><?php endif; ?>
            <table>
                <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Plan</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
                <tbody>
                    <?php foreach ($users as $user): ?>
                    <tr>
                        <td>#<?php echo $user['id']; ?></td>
                        <td><?php echo htmlspecialchars($user['name']); ?></td>
                        <td><?php echo htmlspecialchars($user['email']); ?></td>
                        <td>
                            <form method="POST" style="display: inline;">
                                <input type="hidden" name="user_id" value="<?php echo $user['id']; ?>">
                                <select name="plan_id" onchange="this.form.submit()">
                                    <?php foreach ($plans as $plan): ?>
                                        <option value="<?php echo $plan['id']; ?>" <?php echo $user['plan_id'] == $plan['id'] ? 'selected' : ''; ?>><?php echo $plan['name']; ?></option>
                                    <?php endforeach; ?>
                                </select>
                                <input type="hidden" name="update_plan" value="1">
                            </form>
                        </td>
                        <td><span class="badge badge-<?php echo $user['status']; ?>"><?php echo ucfirst($user['status']); ?></span></td>
                        <td><?php echo date('M d, Y', strtotime($user['created_at'])); ?></td>
                        <td>
                            <?php if ($user['status'] == 'active'): ?>
                                <a href="?ban=<?php echo $user['id']; ?>" class="btn-icon btn-warning" onclick="return confirm('Ban this user?')">Ban</a>
                            <?php else: ?>
                                <a href="?unban=<?php echo $user['id']; ?>" class="btn-icon btn-success" onclick="return confirm('Unban this user?')">Unban</a>
                            <?php endif; ?>
                            <a href="?delete=<?php echo $user['id']; ?>" class="btn-icon btn-danger" onclick="return confirm('Delete this user?')">Delete</a>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </main>
    </div>
</body>
</html>