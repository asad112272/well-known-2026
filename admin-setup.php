<?php
require_once 'includes/config.php';
require_once 'includes/db.php';

$password = password_hash('admin123', PASSWORD_DEFAULT);

// Check if admin exists
$stmt = db()->prepare("SELECT id FROM users WHERE email = 'admin@example.com'");
$stmt->execute();
$exists = $stmt->fetch();

if ($exists) {
    $stmt = db()->prepare("UPDATE users SET password = ?, is_admin = 1 WHERE email = 'admin@example.com'");
    $stmt->execute([$password]);
    echo "✅ Admin password reset!<br>";
} else {
    $stmt = db()->prepare("INSERT INTO users (name, email, password, plan_id, is_admin, status) VALUES ('Administrator', 'admin@example.com', ?, 3, 1, 'active')");
    $stmt->execute([$password]);
    echo "✅ Admin created!<br>";
}

echo "<br><strong>Login here:</strong> <a href='" . SITE_URL . "admin/login.php'>" . SITE_URL . "admin/login.php</a><br>";
echo "<strong>Email:</strong> admin@example.com<br>";
echo "<strong>Password:</strong> admin123<br>";
?>