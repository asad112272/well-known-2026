<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/auth.php';

requireLogin();

$user_id = $_SESSION['user_id'];

$payments = db()->prepare("SELECT pr.*, p.name as plan_name FROM payment_requests pr LEFT JOIN plans p ON pr.requested_plan_id = p.id WHERE pr.user_id = ? ORDER BY pr.created_at DESC");
$payments->execute([$user_id]);
$payments = $payments->fetchAll();

$page_title = 'Payment History';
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
        .dashboard-header { background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); padding: 15px 0; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
        .dashboard-nav { display: flex; justify-content: space-between; align-items: center; }
        .logo h2 { background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .dashboard-container { padding: 40px 0; }
        .dashboard-sidebar { width: 280px; background: white; border-radius: 15px; padding: 20px; position: fixed; }
        .dashboard-menu a { display: flex; align-items: center; gap: 12px; padding: 12px 15px; color: #666; text-decoration: none; border-radius: 10px; }
        .dashboard-menu a:hover, .dashboard-menu a.active { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .dashboard-content { margin-left: 310px; }
        .payment-card { background: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .status-pending { color: #f59e0b; }
        .status-verified { color: #10b981; }
        .status-cancelled { color: #ef4444; }
        table { width: 100%; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
        @media (max-width: 768px) {
            .dashboard-sidebar { position: static; width: 100%; margin-bottom: 20px; }
            .dashboard-content { margin-left: 0; }
            table { display: block; overflow-x: auto; }
        }
    </style>
</head>
<body>
    <header class="dashboard-header">
        <div class="container">
            <div class="dashboard-nav">
                <div class="logo"><h2>PDF Tools Suite</h2></div>
                <div class="user-name"><i class="fas fa-user-circle"></i> <?php echo htmlspecialchars($_SESSION['user_name']); ?></div>
            </div>
        </div>
    </header>
    
    <div class="dashboard-container">
        <div class="container">
            <div class="dashboard-sidebar">
                <nav class="dashboard-menu">
                    <a href="dashboard.php"><i class="fas fa-tachometer-alt"></i> Overview</a>
                    <a href="profile.php"><i class="fas fa-user"></i> Profile</a>
                    <a href="upgrade.php"><i class="fas fa-crown"></i> Upgrade Plan</a>
                    <a href="payment-history.php" class="active"><i class="fas fa-history"></i> Payment History</a>
                    <a href="../logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </nav>
            </div>
            
            <div class="dashboard-content">
                <h2 style="margin-bottom: 20px;">Payment History</h2>
                
                <?php if (empty($payments)): ?>
                    <div class="payment-card" style="text-align: center;">
                        <p>No payment requests found.</p>
                        <a href="upgrade.php" class="btn btn-primary" style="display: inline-block; margin-top: 15px;">Upgrade Now</a>
                    </div>
                <?php else: ?>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Plan</th>
                                <th>Amount</th>
                                <th>Method</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($payments as $payment): ?>
                            <tr>
                                <td><?php echo date('M d, Y', strtotime($payment['created_at'])); ?></td>
                                <td><?php echo $payment['plan_name']; ?></td>
                                <td>$<?php echo $payment['amount']; ?></td>
                                <td><?php echo ucfirst($payment['payment_method']); ?></td>
                                <td class="status-<?php echo $payment['status']; ?>">
                                    <?php echo ucfirst($payment['status']); ?>
                                </td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                <?php endif; ?>
            </div>
        </div>
    </div>
</body>
</html>