<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/auth.php';

// Require login
requireLogin();

$user_id = $_SESSION['user_id'];
$user = getUserById($user_id);
$message = '';
$error = '';

// Handle profile update
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['update_profile'])) {
        $name = sanitize($_POST['name']);
        $email = sanitize($_POST['email']);
        
        $result = updateProfile($user_id, $name, $email);
        if ($result['success']) {
            $message = $result['message'];
            $user = getUserById($user_id); // Refresh user data
        } else {
            $error = $result['message'];
        }
    }
    
    if (isset($_POST['change_password'])) {
        $current_password = $_POST['current_password'];
        $new_password = $_POST['new_password'];
        $confirm_password = $_POST['confirm_password'];
        
        $result = changePassword($user_id, $current_password, $new_password, $confirm_password);
        if ($result['success']) {
            $message = $result['message'];
        } else {
            $error = $result['message'];
        }
    }
}

$page_title = 'My Profile - PDF Tools Suite';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $page_title; ?></title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; background: #f5f5f5; }
        
        .dashboard-header { background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); padding: 15px 0; position: sticky; top: 0; z-index: 100; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
        .dashboard-nav { display: flex; justify-content: space-between; align-items: center; }
        .logo h2 { background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .user-menu { position: relative; }
        .user-name { display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 8px 15px; background: #f5f5f5; border-radius: 10px; }
        .user-dropdown { position: absolute; top: 100%; right: 0; background: white; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); min-width: 200px; display: none; z-index: 100; }
        .user-menu:hover .user-dropdown { display: block; }
        .user-dropdown a { display: flex; align-items: center; gap: 10px; padding: 10px 15px; color: #333; text-decoration: none; transition: all 0.3s; }
        .user-dropdown a:hover { background: #f5f5f5; }
        
        .dashboard-container { padding: 40px 0; }
        .dashboard-sidebar { width: 280px; background: white; border-radius: 15px; padding: 20px; position: fixed; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .dashboard-menu a { display: flex; align-items: center; gap: 12px; padding: 12px 15px; color: #666; text-decoration: none; border-radius: 10px; transition: all 0.3s; }
        .dashboard-menu a:hover, .dashboard-menu a.active { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .dashboard-content { margin-left: 310px; }
        
        .profile-card { background: white; border-radius: 20px; padding: 30px; margin-bottom: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .profile-header { display: flex; align-items: center; gap: 20px; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #f0f0f0; }
        .avatar { width: 80px; height: 80px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 32px; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 500; color: #333; }
        .form-group input { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 10px; font-size: 14px; }
        .form-group input:focus { outline: none; border-color: #667eea; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .btn { padding: 12px 25px; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; transition: all 0.3s; }
        .btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(102,126,234,0.4); }
        .alert { padding: 12px 15px; border-radius: 10px; margin-bottom: 20px; }
        .alert-success { background: #d1fae5; color: #065f46; border-left: 4px solid #10b981; }
        .alert-error { background: #fee2e2; color: #991b1b; border-left: 4px solid #ef4444; }
        
        @media (max-width: 768px) {
            .dashboard-sidebar { position: static; width: 100%; margin-bottom: 20px; }
            .dashboard-content { margin-left: 0; }
            .form-row { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <header class="dashboard-header">
        <div class="container">
            <div class="dashboard-nav">
                <div class="logo">
    <a href="<?php echo SITE_URL; ?>">
        <?php $logo = getSetting('site_logo'); ?>
        <?php if ($logo): ?>
            <img src="<?php echo $logo; ?>" alt="Logo">
        <?php else: ?>
            <h2>PDF Tools Suite</h2>
        <?php endif; ?>
    </a>
</div>
                <div class="user-menu">
                    <div class="user-name"><i class="fas fa-user-circle"></i> <?php echo htmlspecialchars($_SESSION['user_name']); ?> <i class="fas fa-chevron-down"></i></div>
                    <div class="user-dropdown">
                        <a href="profile.php"><i class="fas fa-user"></i> Profile</a>
                        <a href="upgrade.php"><i class="fas fa-crown"></i> Upgrade Plan</a>
                        <hr>
                        <a href="../logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a>
                    </div>
                </div>
            </div>
        </div>
    </header>
    
    <div class="dashboard-container">
        <div class="container">
            <div class="dashboard-sidebar">
                <nav class="dashboard-menu">
                    <a href="dashboard.php"><i class="fas fa-tachometer-alt"></i> Overview</a>
                    <a href="profile.php" class="active"><i class="fas fa-user"></i> Profile</a>
                    <a href="upgrade.php"><i class="fas fa-crown"></i> Upgrade Plan</a>
                    <a href="../logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </nav>
            </div>
            
            <div class="dashboard-content">
                <?php if ($message): ?>
                    <div class="alert alert-success"><?php echo $message; ?></div>
                <?php endif; ?>
                <?php if ($error): ?>
                    <div class="alert alert-error"><?php echo $error; ?></div>
                <?php endif; ?>
                
                <!-- Profile Information -->
                <div class="profile-card">
                    <div class="profile-header">
                        <div class="avatar"><i class="fas fa-user"></i></div>
                        <div><h2><?php echo htmlspecialchars($user['name']); ?></h2><p>Member since <?php echo date('F Y', strtotime($user['created_at'])); ?></p></div>
                    </div>
                    
                    <form method="POST">
                        <input type="hidden" name="update_profile" value="1">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Full Name</label>
                                <input type="text" name="name" value="<?php echo htmlspecialchars($user['name']); ?>" required>
                            </div>
                            <div class="form-group">
                                <label>Email Address</label>
                                <input type="email" name="email" value="<?php echo htmlspecialchars($user['email']); ?>" required>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary">Update Profile</button>
                    </form>
                </div>
                
                <!-- Change Password -->
                <div class="profile-card">
                    <h3 style="margin-bottom: 20px;">Change Password</h3>
                    <form method="POST">
                        <input type="hidden" name="change_password" value="1">
                        <div class="form-group">
                            <label>Current Password</label>
                            <input type="password" name="current_password" required>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>New Password</label>
                                <input type="password" name="new_password" required minlength="6">
                            </div>
                            <div class="form-group">
                                <label>Confirm New Password</label>
                                <input type="password" name="confirm_password" required>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary">Change Password</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</body>
</html>