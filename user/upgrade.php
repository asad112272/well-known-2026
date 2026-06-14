<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';
require_once '../includes/auth.php';

// Require login
if (!isLoggedIn()) {
    header('Location: login.php');
    exit;
}

$user_id = $_SESSION['user_id'];
$user = getUserById($user_id);
$message = '';
$error = '';

// Get plans
$plans = db()->query("SELECT * FROM plans ORDER BY price ASC")->fetchAll();

// Handle payment request
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_payment'])) {
    $plan_id = (int)$_POST['plan_id'];
    $payment_method = sanitize($_POST['payment_method']);
    $transaction_id = sanitize($_POST['transaction_id']);
    $sender_name = sanitize($_POST['sender_name']);
    $sender_phone = sanitize($_POST['sender_phone']);
    
    // Get plan amount
    $stmt = db()->prepare("SELECT * FROM plans WHERE id = ?");
    $stmt->execute([$plan_id]);
    $plan = $stmt->fetch();
    
    if (!$plan) {
        $error = "Invalid plan selected.";
    } else {
        // Handle payment proof upload
        $payment_proof = '';
        $upload_dir = dirname(__DIR__) . '/uploads/payments/';
        if (!is_dir($upload_dir)) mkdir($upload_dir, 0777, true);
        
        if (isset($_FILES['payment_proof']) && $_FILES['payment_proof']['error'] === UPLOAD_ERR_OK) {
            $filename = time() . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '', basename($_FILES['payment_proof']['name']));
            if (move_uploaded_file($_FILES['payment_proof']['tmp_name'], $upload_dir . $filename)) {
                $payment_proof = $filename;
            }
        }
        
        // Save payment request
        $stmt = db()->prepare("INSERT INTO payment_requests (user_id, requested_plan_id, payment_method, amount, transaction_id, sender_name, sender_phone, payment_proof, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')");
        $stmt->execute([$user_id, $plan_id, $payment_method, $plan['price'], $transaction_id, $sender_name, $sender_phone, $payment_proof]);
        
        $message = "Your payment request has been submitted! Admin will verify and upgrade your plan within 24 hours.";
    }
}

$page_title = 'Upgrade Plan - PDF Tools Suite';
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
        .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
        
        .dashboard-header { background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); padding: 15px 0; }
        .dashboard-nav { display: flex; justify-content: space-between; align-items: center; }
        .logo a { font-size: 24px; font-weight: bold; text-decoration: none; background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .user-menu { position: relative; }
        .user-name { display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 8px 15px; background: #f5f5f5; border-radius: 10px; }
        .user-dropdown { position: absolute; top: 100%; right: 0; background: white; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); min-width: 200px; display: none; z-index: 100; }
        .user-menu:hover .user-dropdown { display: block; }
        .user-dropdown a { display: flex; align-items: center; gap: 10px; padding: 10px 15px; color: #333; text-decoration: none; }
        
        .dashboard-container { padding: 40px 0; }
        .dashboard-sidebar { width: 280px; background: white; border-radius: 15px; padding: 20px; position: fixed; }
        .dashboard-menu a { display: flex; align-items: center; gap: 12px; padding: 12px 15px; color: #666; text-decoration: none; border-radius: 10px; }
        .dashboard-menu a:hover, .dashboard-menu a.active { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .dashboard-content { margin-left: 310px; }
        
        .current-plan-card { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 20px; padding: 30px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; }
        .pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 25px; margin-top: 30px; }
        .pricing-card { background: white; border-radius: 20px; padding: 30px; text-align: center; transition: all 0.3s; box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
        .pricing-card.featured { border: 2px solid #667eea; position: relative; }
        .popular-badge { position: absolute; top: -12px; right: 20px; background: #667eea; color: white; padding: 5px 15px; border-radius: 20px; font-size: 12px; }
        .price { font-size: 48px; font-weight: 700; color: #333; margin: 20px 0; }
        .price span { font-size: 18px; font-weight: 400; color: #666; }
        .features { list-style: none; margin: 20px 0; text-align: left; }
        .features li { padding: 8px 0; display: flex; align-items: center; gap: 10px; }
        .btn { padding: 12px 25px; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; width: 100%; }
        .btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .btn-outline { background: transparent; border: 2px solid #667eea; color: #667eea; }
        .alert { padding: 12px 15px; border-radius: 10px; margin-bottom: 20px; }
        .alert-success { background: #d1fae5; color: #065f46; border-left: 4px solid #10b981; }
        .alert-error { background: #fee2e2; color: #991b1b; border-left: 4px solid #ef4444; }
        
        .modal { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 20px; max-width: 600px; width: 90%; max-height: 85vh; overflow-y: auto; padding: 25px; }
        .modal-header { display: flex; justify-content: space-between; padding-bottom: 15px; margin-bottom: 15px; border-bottom: 1px solid #ddd; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .form-group input, .form-group select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; }
        
        @media (max-width: 768px) {
            .dashboard-sidebar { position: static; width: 100%; margin-bottom: 20px; }
            .dashboard-content { margin-left: 0; }
            .current-plan-card { flex-direction: column; text-align: center; gap: 15px; }
            .pricing-grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <header class="dashboard-header">
        <div class="container">
            <div class="dashboard-nav">
                <div class="logo"><a href="/">PDF Tools Suite</a></div>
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
                    <a href="dashboard.php"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
                    <a href="profile.php"><i class="fas fa-user"></i> Profile</a>
                    <a href="upgrade.php" class="active"><i class="fas fa-crown"></i> Upgrade Plan</a>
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
                
                <!-- Current Plan -->
                <div class="current-plan-card">
                    <div>
                        <h3>Current Plan: <?php echo ucfirst($user['plan_name'] ?? 'Free'); ?></h3>
                        <p><?php echo $user['daily_limit'] ? $user['daily_limit'] . ' files per day' : 'Unlimited usage'; ?></p>
                    </div>
                    <div>
                        <a href="#pricing" class="btn btn-primary" style="background: white; color: #667eea; width: auto;">Upgrade</a>
                    </div>
                </div>
                
                <!-- Pricing Plans -->
                <h2 style="margin-bottom: 20px;" id="pricing">Choose Your Plan</h2>
                <div class="pricing-grid">
                    <?php foreach ($plans as $plan): ?>
                    <div class="pricing-card <?php echo $plan['slug'] === 'starter' ? 'featured' : ''; ?>">
                        <?php if ($plan['slug'] === 'starter'): ?>
                            <div class="popular-badge">Most Popular</div>
                        <?php endif; ?>
                        <h3><?php echo $plan['name']; ?></h3>
                        <div class="price">
                            <?php if ($plan['price'] > 0): ?>
                                $<?php echo $plan['price']; ?> <span>/month</span>
                            <?php else: ?>
                                Free
                            <?php endif; ?>
                        </div>
                        <ul class="features">
                            <li><i class="fas fa-check"></i> <?php echo $plan['daily_limit'] === null ? 'Unlimited' : $plan['daily_limit']; ?> files/day</li>
                            <li><i class="fas fa-check"></i> All PDF tools access</li>
                            <li><i class="fas <?php echo $plan['slug'] !== 'free' ? 'fa-check' : 'fa-times'; ?>"></i> Priority support</li>
                        </ul>
                        <?php if ($user['plan_id'] == $plan['id']): ?>
                            <button class="btn btn-outline" disabled>Current Plan</button>
                        <?php elseif ($plan['price'] > 0): ?>
                            <button class="btn btn-primary" onclick="showPaymentModal(<?php echo $plan['id']; ?>, '<?php echo $plan['name']; ?>', <?php echo $plan['price']; ?>)">Upgrade</button>
                        <?php else: ?>
                            <button class="btn btn-outline" disabled>Free</button>
                        <?php endif; ?>
                    </div>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Payment Modal -->
    <div id="paymentModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Submit Payment Details</h3>
                <button onclick="closeModal()" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
            </div>
            <form method="POST" enctype="multipart/form-data">
                <input type="hidden" name="plan_id" id="plan_id">
                <div id="planInfo" style="text-align: center; margin-bottom: 15px;"></div>
                
                <div class="form-group">
                    <label>Payment Method</label>
                    <select name="payment_method" required>
                        <option value="paypal">PayPal</option>
                        <option value="easypaisa">Easypaisa</option>
                        <option value="jazzcash">JazzCash</option>
                        <option value="bank">Bank Transfer</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Transaction ID</label>
                    <input type="text" name="transaction_id" required>
                </div>
                
                <div class="form-group">
                    <label>Your Name</label>
                    <input type="text" name="sender_name" value="<?php echo htmlspecialchars($user['name']); ?>" required>
                </div>
                
                <div class="form-group">
                    <label>Phone Number</label>
                    <input type="tel" name="sender_phone" required>
                </div>
                
                <div class="form-group">
                    <label>Payment Proof (Screenshot)</label>
                    <input type="file" name="payment_proof" accept="image/*">
                </div>
                
                <button type="submit" name="submit_payment" class="btn btn-primary">Submit Request</button>
            </form>
        </div>
    </div>
    
    <script>
        function showPaymentModal(planId, planName, planPrice) {
            document.getElementById('plan_id').value = planId;
            document.getElementById('planInfo').innerHTML = `<strong>${planName} Plan</strong><br>Amount: $${planPrice} USD`;
            document.getElementById('paymentModal').style.display = 'flex';
        }
        
        function closeModal() {
            document.getElementById('paymentModal').style.display = 'none';
        }
        
        // Close modal when clicking outside
        window.onclick = function(event) {
            if (event.target === document.getElementById('paymentModal')) {
                closeModal();
            }
        }
    </script>
</body>
</html>