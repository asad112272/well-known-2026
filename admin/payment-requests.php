<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

// Check admin
if (!isset($_SESSION['user_id']) || !isset($_SESSION['is_admin']) || $_SESSION['is_admin'] !== true) {
    header('Location: index.php');
    exit;
}

$message = '';
$error = '';

// Handle payment verification - ONLY when admin clicks verify
if (isset($_GET['verify'])) {
    $id = (int)$_GET['verify'];
    
    // Get payment request
    $stmt = db()->prepare("SELECT * FROM payment_requests WHERE id = ? AND status = 'pending'");
    $stmt->execute([$id]);
    $request = $stmt->fetch();
    
    if ($request) {
        // Update payment request status
        $stmt = db()->prepare("UPDATE payment_requests SET status = 'verified', updated_at = NOW() WHERE id = ?");
        $stmt->execute([$id]);
        
        // Upgrade user plan
        $stmt = db()->prepare("UPDATE users SET plan_id = ? WHERE id = ?");
        $stmt->execute([$request['requested_plan_id'], $request['user_id']]);
        
        // Get user and plan details
        $user = getUserById($request['user_id']);
        $stmt = db()->prepare("SELECT * FROM plans WHERE id = ?");
        $stmt->execute([$request['requested_plan_id']]);
        $plan = $stmt->fetch();
        
        // Send email to user
        $subject = "Your Plan Has Been Upgraded!";
        $body = "<h2>Congratulations, {$user['name']}!</h2>";
        $body .= "<p>Your payment has been verified and your plan has been upgraded to <strong>{$plan['name']}</strong>.</p>";
        $body .= "<p>You now have " . ($plan['daily_limit'] ? $plan['daily_limit'] . ' files per day' : 'unlimited access') . ".</p>";
        $body .= "<p>Thank you for choosing PDF Tools Suite!</p>";
        
        sendEmail($user['email'], $subject, $body);
        
        $message = "Payment verified and user plan upgraded successfully!";
        header("Location: payment-requests.php?msg=verified");
        exit;
    }
}

// Handle payment rejection
if (isset($_GET['reject'])) {
    $id = (int)$_GET['reject'];
    $stmt = db()->prepare("UPDATE payment_requests SET status = 'cancelled', updated_at = NOW() WHERE id = ?");
    $stmt->execute([$id]);
    $message = "Payment request rejected!";
    header("Location: payment-requests.php?msg=rejected");
    exit;
}

// Get all payment requests
$requests = db()->query("SELECT pr.*, u.name, u.email, p.name as plan_name 
                         FROM payment_requests pr 
                         LEFT JOIN users u ON pr.user_id = u.id 
                         LEFT JOIN plans p ON pr.requested_plan_id = p.id 
                         ORDER BY pr.created_at DESC")->fetchAll();
?>
<!DOCTYPE html>
<html>
<head>
    <title>Payment Requests</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; min-height: 100vh; }
        .sidebar-header { padding: 20px; text-align: center; }
        .sidebar-nav a { display: block; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; }
        .sidebar-nav a:hover { background: rgba(255,255,255,0.1); }
        .admin-main { flex: 1; padding: 20px; }
        .admin-header { margin-bottom: 20px; }
        .btn { padding: 5px 10px; border-radius: 5px; text-decoration: none; display: inline-block; margin: 2px; }
        .btn-success { background: #10b981; color: white; }
        .btn-danger { background: #ef4444; color: white; }
        .alert { padding: 12px; border-radius: 5px; margin-bottom: 20px; }
        .alert-success { background: #d1fae5; color: #065f46; }
        table { width: 100%; background: white; border-radius: 8px; overflow: hidden; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; }
        .status-pending { background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 20px; font-size: 12px; display: inline-block; }
        .status-verified { background: #d1fae5; color: #065f46; padding: 4px 12px; border-radius: 20px; font-size: 12px; display: inline-block; }
        .status-cancelled { background: #fee2e2; color: #991b1b; padding: 4px 12px; border-radius: 20px; font-size: 12px; display: inline-block; }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        <main class="admin-main">
            <div class="admin-header">
                <h1>Payment Requests</h1>
            </div>
            
            <?php if ($message): ?>
                <div class="alert alert-success"><?php echo $message; ?></div>
            <?php endif; ?>
            
            <?php if (empty($requests)): ?>
                <div style="background: white; padding: 40px; text-align: center;">No payment requests found.</div>
            <?php else: ?>
                <table>
                    <thead>
                        <tr><th>ID</th><th>User</th><th>Plan</th><th>Amount</th><th>Method</th><th>Transaction</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        <?php foreach ($requests as $req): ?>
                        <tr>
                            <td>#<?php echo $req['id']; ?></td>
                            <td><?php echo htmlspecialchars($req['name']); ?><br><small><?php echo $req['email']; ?></small></td>
                            <td><?php echo $req['plan_name']; ?></td>
                            <td>$<?php echo $req['amount']; ?></td>
                            <td><?php echo ucfirst($req['payment_method']); ?></td>
                            <td><?php echo htmlspecialchars($req['transaction_id']); ?></td>
                            <td><span class="status-<?php echo $req['status']; ?>"><?php echo ucfirst($req['status']); ?></span></td>
                            <td><?php echo date('M d, Y', strtotime($req['created_at'])); ?></td>
                            <td>
                                <?php if ($req['status'] == 'pending'): ?>
                                    <a href="?verify=<?php echo $req['id']; ?>" class="btn btn-success" onclick="return confirm('Verify this payment? This will upgrade the user plan.')">Verify</a>
                                    <a href="?reject=<?php echo $req['id']; ?>" class="btn btn-danger" onclick="return confirm('Reject this payment?')">Reject</a>
                                <?php endif; ?>
                            </td>
                        </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            <?php endif; ?>
        </main>
    </div>
</body>
</html>