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

// Handle add/edit/delete
if (isset($_GET['delete'])) {
    $id = (int)$_GET['delete'];
    $stmt = db()->prepare("DELETE FROM faqs WHERE id = ?");
    $stmt->execute([$id]);
    $message = 'FAQ deleted successfully!';
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $question = sanitize($_POST['question']);
    $answer = sanitize($_POST['answer']);
    $order = (int)$_POST['order'];
    $status = $_POST['status'];
    
    if (isset($_POST['faq_id']) && !empty($_POST['faq_id'])) {
        $id = (int)$_POST['faq_id'];
        $stmt = db()->prepare("UPDATE faqs SET question=?, answer=?, `order`=?, status=? WHERE id=?");
        $stmt->execute([$question, $answer, $order, $status, $id]);
        $message = 'FAQ updated successfully!';
    } else {
        $stmt = db()->prepare("INSERT INTO faqs (question, answer, `order`, status) VALUES (?, ?, ?, ?)");
        $stmt->execute([$question, $answer, $order, $status]);
        $message = 'FAQ added successfully!';
    }
}

$faqs = db()->query("SELECT * FROM faqs ORDER BY `order` ASC")->fetchAll();
?>
<!DOCTYPE html>
<html>
<head>
    <title>FAQ Management</title>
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
        .admin-header { display: flex; justify-content: space-between; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 2px solid #ddd; }
        .btn { padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; background: #667eea; color: white; }
        .faq-item { background: white; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .faq-question { font-weight: bold; margin-bottom: 10px; display: flex; justify-content: space-between; }
        .modal { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); align-items: center; justify-content: center; }
        .modal-content { background: white; padding: 30px; border-radius: 10px; width: 90%; max-width: 600px; }
        .form-group { margin-bottom: 15px; }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 5px; }
        .alert { padding: 10px; border-radius: 5px; margin-bottom: 20px; background: #d1fae5; color: #065f46; }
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
                <a href="faq.php" class="active"><i class="fas fa-question-circle"></i> FAQ</a>
                <a href="../logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a>
            </nav>
        </aside>
        <main class="admin-main">
            <div class="admin-header"><h1>FAQ Management</h1><button class="btn" onclick="showModal()">+ Add FAQ</button></div>
            <?php if ($message): ?><div class="alert"><?php echo $message; ?></div><?php endif; ?>
            <?php foreach ($faqs as $faq): ?>
            <div class="faq-item">
                <div class="faq-question">
                    <span><?php echo htmlspecialchars($faq['question']); ?></span>
                    <div><a href="?delete=<?php echo $faq['id']; ?>" onclick="return confirm('Delete?')" style="color: red;">Delete</a></div>
                </div>
                <div><?php echo nl2br(htmlspecialchars($faq['answer'])); ?></div>
                <div style="margin-top: 10px; font-size: 12px; color: #666;">Order: <?php echo $faq['order']; ?> | Status: <?php echo $faq['status']; ?></div>
            </div>
            <?php endforeach; ?>
        </main>
    </div>
    <div id="modal" class="modal"><div class="modal-content"><h3>Add FAQ</h3><form method="POST"><div class="form-group"><input type="text" name="question" placeholder="Question" required></div><div class="form-group"><textarea name="answer" rows="5" placeholder="Answer" required></textarea></div><div class="form-group"><input type="number" name="order" placeholder="Order" value="0"></div><div class="form-group"><select name="status"><option value="active">Active</option><option value="inactive">Inactive</option></select></div><button type="submit" class="btn">Save</button> <button type="button" onclick="closeModal()">Cancel</button></form></div></div>
    <script>function showModal(){document.getElementById('modal').style.display='flex';}function closeModal(){document.getElementById('modal').style.display='none';}</script>
</body>
</html>