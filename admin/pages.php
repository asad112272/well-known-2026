<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

// Simple admin check - no redirect loops
$is_admin = false;
if (isset($_SESSION['user_id']) && isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    $is_admin = true;
}

if (!$is_admin) {
    // Show login form instead of redirect loop
    ?>
    <!DOCTYPE html>
    <html>
    <head><title>Admin Login</title><style>body{font-family:Arial;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;align-items:center;justify-content:center;height:100vh;} .login-box{background:white;padding:40px;border-radius:20px;width:400px;} input{width:100%;padding:12px;margin:10px 0;border:1px solid #ddd;border-radius:8px;} button{width:100%;padding:12px;background:#667eea;color:white;border:none;border-radius:8px;cursor:pointer;} .error{color:red;margin-bottom:15px;}</style></head>
    <body>
    <div class="login-box"><h2>Admin Login</h2>
    <?php if(isset($_GET['error'])) echo '<div class="error">Invalid credentials</div>'; ?>
    <form method="POST" action="login.php"><input type="email" name="email" placeholder="Admin Email" required><input type="password" name="password" placeholder="Password" required><button type="submit">Login</button></form></div>
    </body></html>
    <?php
    exit;
}

$message = '';

// Handle delete
if (isset($_GET['delete'])) {
    db()->prepare("DELETE FROM pages WHERE id = ?")->execute([(int)$_GET['delete']]);
    $message = "Page deleted!";
}

// Handle create/update
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = sanitize($_POST['title']);
    $slug = createSlug($title);
    $content = $_POST['content'];
    $status = $_POST['status'];
    
    if (isset($_POST['page_id']) && !empty($_POST['page_id'])) {
        $id = (int)$_POST['page_id'];
        db()->prepare("UPDATE pages SET title=?, slug=?, content=?, status=? WHERE id=?")->execute([$title, $slug, $content, $status, $id]);
        $message = "Page updated!";
    } else {
        db()->prepare("INSERT INTO pages (title, slug, content, status) VALUES (?, ?, ?, ?)")->execute([$title, $slug, $content, $status]);
        $message = "Page created!";
    }
}

$pages = db()->query("SELECT * FROM pages ORDER BY id ASC")->fetchAll();
?>
<!DOCTYPE html>
<html>
<head>
    <title>Pages Manager</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; min-height: 100vh; }
        .sidebar-header { padding: 20px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .sidebar-nav a { display: block; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; }
        .sidebar-nav a:hover { background: rgba(255,255,255,0.1); color: white; }
        .admin-main { flex: 1; padding: 20px; }
        .admin-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .btn { padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; }
        .page-card { background: white; border-radius: 8px; padding: 15px; margin-bottom: 15px; }
        .alert { padding: 12px; background: #d1fae5; color: #065f46; border-radius: 5px; margin-bottom: 20px; }
        .modal { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 10px; max-width: 800px; width: 90%; max-height: 85vh; overflow-y: auto; }
        .modal-header { padding: 20px; border-bottom: 1px solid #ddd; display: flex; justify-content: space-between; }
        .modal-body { padding: 20px; }
        .form-group { margin-bottom: 15px; }
        .form-group input, .form-group select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        <main class="admin-main">
            <div class="admin-header">
                <h1>Pages Manager</h1>
                <button class="btn" onclick="showCreateModal()">+ Create Page</button>
            </div>
            <?php if ($message): ?>
                <div class="alert"><?php echo $message; ?></div>
            <?php endif; ?>
            <?php foreach ($pages as $page): ?>
            <div class="page-card">
                <h3><?php echo htmlspecialchars($page['title']); ?></h3>
                <p>Slug: <?php echo $page['slug']; ?> | Status: <?php echo ucfirst($page['status']); ?></p>
                <button class="btn" onclick="editPage(<?php echo $page['id']; ?>)">Edit</button>
                <a href="?delete=<?php echo $page['id']; ?>" class="btn" style="background:#ef4444;" onclick="return confirm('Delete?')">Delete</a>
                <a href="/<?php echo $page['slug']; ?>" target="_blank" class="btn" style="background:#10b981;">View</a>
            </div>
            <?php endforeach; ?>
        </main>
    </div>
    
    <div id="pageModal" class="modal">
        <div class="modal-content">
            <div class="modal-header"><h3 id="modalTitle">Create Page</h3><button onclick="closeModal()" style="background:none; border:none; font-size:24px;">&times;</button></div>
            <form method="POST" id="pageForm">
                <input type="hidden" name="page_id" id="page_id">
                <div class="modal-body">
                    <div class="form-group"><input type="text" name="title" id="title" placeholder="Page Title" required></div>
                    <div class="form-group"><div id="editor" style="height: 200px;"></div><textarea name="content" id="content" style="display:none;"></textarea></div>
                    <div class="form-group"><select name="status" id="status"><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
                </div>
                <div style="padding:20px; border-top:1px solid #ddd;"><button type="submit" class="btn">Save Page</button></div>
            </form>
        </div>
    </div>
    
    <script src="https://cdn.quilljs.com/1.3.6/quill.min.js"></script>
    <script>
        var quill = new Quill('#editor', { theme: 'snow', placeholder: 'Page content...' });
        function showCreateModal() { document.getElementById('modalTitle').innerHTML = 'Create Page'; document.getElementById('page_id').value = ''; document.getElementById('title').value = ''; document.getElementById('status').value = 'active'; quill.setContents([]); document.getElementById('pageModal').style.display = 'flex'; }
        function editPage(id) { fetch(`get-page.php?id=${id}`).then(r=>r.json()).then(data=>{ document.getElementById('modalTitle').innerHTML = 'Edit Page'; document.getElementById('page_id').value = data.id; document.getElementById('title').value = data.title; document.getElementById('status').value = data.status; quill.root.innerHTML = data.content; document.getElementById('pageModal').style.display = 'flex'; }); }
        function closeModal() { document.getElementById('pageModal').style.display = 'none'; }
        document.getElementById('pageForm').addEventListener('submit', function() { document.getElementById('content').value = quill.root.innerHTML; });
    </script>
</body>
</html>