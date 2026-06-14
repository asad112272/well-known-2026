<?php
session_start();
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

// Simple admin check - NO REDIRECT LOOP
$is_admin = false;
if (isset($_SESSION['user_id']) && isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    $is_admin = true;
}

if (!$is_admin) {
    ?>
    <!DOCTYPE html>
    <html>
    <head>
        <title>Admin Login</title>
        <style>
            body { font-family: Arial; background: linear-gradient(135deg, #667eea, #764ba2); min-height: 100vh; display: flex; align-items: center; justify-content: center; margin: 0; padding: 20px; }
            .login-box { background: white; border-radius: 20px; padding: 40px; width: 100%; max-width: 400px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
            h2 { text-align: center; margin-bottom: 30px; }
            input { width: 100%; padding: 12px; margin: 10px 0; border: 1px solid #ddd; border-radius: 8px; }
            button { width: 100%; padding: 12px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; }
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
                <input type="email" name="email" placeholder="Admin Email" required>
                <input type="password" name="password" placeholder="Password" required>
                <button type="submit">Login</button>
            </form>
        </div>
    </body>
    </html>
    <?php
    exit;
}

$message = '';
$error = '';

// Handle tool update - FIXED: Keep original slug
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_tool'])) {
    $tool_id = (int)$_POST['tool_id'];
    $name = sanitize($_POST['name']);
    $original_slug = sanitize($_POST['original_slug']); // ← USE THIS instead of creating new
    $description = sanitize($_POST['description']);
    $icon = sanitize($_POST['icon']);
    $icon_color = sanitize($_POST['icon_color']);
    $access_level = $_POST['access_level'];
    $status = $_POST['status'];
    $button_text = sanitize($_POST['button_text']);
    $tool_order = (int)$_POST['tool_order'];
    $is_featured = isset($_POST['is_featured']) ? 1 : 0;
    
    try {
        // Keep the original slug, don't change it
        $stmt = db()->prepare("UPDATE tools SET name=?, description=?, icon=?, icon_color=?, access_level=?, status=?, button_text=?, tool_order=?, is_featured=? WHERE id=?");
        $stmt->execute([$name, $description, $icon, $icon_color, $access_level, $status, $button_text, $tool_order, $is_featured, $tool_id]);
        $message = "Tool updated successfully!";
    } catch (Exception $e) {
        $error = "Error: " . $e->getMessage();
    }
}

// Handle delete
if (isset($_GET['delete'])) {
    $id = (int)$_GET['delete'];
    try {
        db()->prepare("DELETE FROM tools WHERE id = ?")->execute([$id]);
        $message = "Tool deleted successfully!";
    } catch (Exception $e) {
        $error = "Error: " . $e->getMessage();
    }
}

// Get all tools
$tools = db()->query("SELECT * FROM tools ORDER BY tool_order ASC, name ASC")->fetchAll();

// Icon suggestions
$icons = [
    'fas fa-file-pdf', 'fas fa-file-image', 'fas fa-object-group', 'fas fa-cut',
    'fas fa-compress-alt', 'fas fa-file-word', 'fas fa-file-excel', 'fas fa-edit',
    'fas fa-lock', 'fas fa-unlock-alt', 'fas fa-watermark', 'fas fa-sync-alt',
    'fas fa-arrow-right', 'fas fa-arrow-left', 'fas fa-eye', 'fas fa-print'
];

$icon_colors = ['#667eea', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
?>
<!DOCTYPE html>
<html>
<head>
    <title>Tools Management</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; min-height: 100vh; }
        .sidebar-header { padding: 20px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .sidebar-nav a { display: block; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; }
        .sidebar-nav a:hover { background: rgba(255,255,255,0.1); color: white; }
        .admin-main { flex: 1; padding: 20px; }
        .admin-header { display: flex; justify-content: space-between; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 2px solid #ddd; }
        .btn { padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; background: #667eea; color: white; }
        .btn-sm { padding: 5px 10px; font-size: 12px; }
        .btn-danger { background: #ef4444; }
        table { width: 100%; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; }
        .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
        .badge-active { background: #10b981; color: white; }
        .badge-hidden { background: #ef4444; color: white; }
        .modal { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 10px; max-width: 600px; width: 90%; max-height: 85vh; overflow-y: auto; padding: 25px; }
        .modal-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 5px; }
        .alert { padding: 12px; border-radius: 5px; margin-bottom: 20px; }
        .alert-success { background: #d1fae5; color: #065f46; }
        .alert-error { background: #fee2e2; color: #991b1b; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        @media (max-width: 768px) { .admin-sidebar { transform: translateX(-100%); } .admin-main { margin-left: 0; } .form-row { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        <main class="admin-main">
            <div class="admin-header">
                <h1>Tools Management</h1>
                <a href="scan-tools.php" class="btn">Scan New Tools</a>
            </div>
            
            <?php if ($message): ?>
                <div class="alert alert-success"><?php echo $message; ?></div>
            <?php endif; ?>
            <?php if ($error): ?>
                <div class="alert alert-error"><?php echo $error; ?></div>
            <?php endif; ?>
            
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Icon</th>
                        <th>Name</th>
                        <th>Access</th>
                        <th>Status</th>
                        <th>Usage</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($tools as $tool): ?>
                    <tr>
                        <td>#<?php echo $tool['id']; ?></td>
                        <td><i class="<?php echo $tool['icon']; ?>" style="font-size: 24px; color: <?php echo $tool['icon_color'] ?? '#667eea'; ?>;"></i></td>
                        <td>
                            <strong><?php echo htmlspecialchars($tool['name']); ?></strong>
                            <br><small><?php echo $tool['file_path']; ?></small>
                        </td>
                        <td><span class="status-badge" style="background: <?php echo $tool['access_level'] == 'free' ? '#10b981' : ($tool['access_level'] == 'starter' ? '#f59e0b' : '#8b5cf6'); ?>; color: white;"><?php echo ucfirst($tool['access_level']); ?></span></td>
                        <td><span class="status-badge badge-<?php echo $tool['status']; ?>"><?php echo ucfirst($tool['status']); ?></span></td>
                        <td><?php echo number_format($tool['usage_count']); ?></td>
                        <td>
                            <button class="btn btn-sm" onclick="editTool(<?php echo $tool['id']; ?>)">Edit</button>
                            <a href="?delete=<?php echo $tool['id']; ?>" class="btn btn-sm btn-danger" onclick="return confirm('Delete this tool?')">Delete</a>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </main>
    </div>
    
    <!-- Edit Modal -->
    <div id="editModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Edit Tool</h3>
                <button onclick="closeModal()" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
            </div>
            <form method="POST" id="editForm">
                <input type="hidden" name="tool_id" id="tool_id">
                <input type="hidden" name="original_slug" id="original_slug">
                <input type="hidden" name="update_tool" value="1">
                
                <div class="form-group">
                    <label>Tool Name</label>
                    <input type="text" name="name" id="tool_name" required>
                    <small style="color: #666;">Changing the name will NOT change the URL. URL remains based on original slug.</small>
                </div>
                
                <div class="form-group">
                    <label>Description</label>
                    <textarea name="description" id="tool_description" rows="3"></textarea>
                </div>
                
                <div class="form-group">
                    <label>Button Text</label>
                    <input type="text" name="button_text" id="button_text" placeholder="Use Tool">
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Icon Class</label>
                        <input type="text" name="icon" id="tool_icon">
                        <div style="display: flex; gap: 5px; flex-wrap: wrap; margin-top: 5px;">
                            <?php foreach ($icons as $icon): ?>
                                <button type="button" class="icon-option" data-icon="<?php echo $icon; ?>" style="padding: 5px 10px; margin: 2px; cursor: pointer;"><i class="<?php echo $icon; ?>"></i></button>
                            <?php endforeach; ?>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Icon Color</label>
                        <input type="text" name="icon_color" id="icon_color">
                        <div style="display: flex; gap: 5px; flex-wrap: wrap; margin-top: 5px;">
                            <?php foreach ($icon_colors as $color): ?>
                                <button type="button" class="color-option" data-color="<?php echo $color; ?>" style="width: 30px; height: 30px; background: <?php echo $color; ?>; border-radius: 50%; cursor: pointer; border: 2px solid #ddd;"></button>
                            <?php endforeach; ?>
                        </div>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Access Level</label>
                        <select name="access_level" id="access_level">
                            <option value="free">Free (All users)</option>
                            <option value="starter">Starter (Starter & Pro)</option>
                            <option value="pro">Pro (Pro only)</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <select name="status" id="status">
                            <option value="active">Active (Visible)</option>
                            <option value="hidden">Hidden (Not visible)</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Order</label>
                        <input type="number" name="tool_order" id="tool_order" value="0">
                    </div>
                    <div class="form-group">
                        <label><input type="checkbox" name="is_featured" id="is_featured" value="1"> Feature on Homepage</label>
                    </div>
                </div>
                
                <button type="submit" class="btn">Save Changes</button>
            </form>
        </div>
    </div>
    
    <script>
        function editTool(id) {
            fetch(`get-tool.php?id=${id}`)
                .then(response => response.json())
                .then(data => {
                    document.getElementById('tool_id').value = data.id;
                    document.getElementById('original_slug').value = data.slug;  // ← Store original slug
                    document.getElementById('tool_name').value = data.name;
                    document.getElementById('tool_description').value = data.description;
                    document.getElementById('button_text').value = data.button_text || 'Use Tool';
                    document.getElementById('tool_icon').value = data.icon;
                    document.getElementById('icon_color').value = data.icon_color || '#667eea';
                    document.getElementById('access_level').value = data.access_level;
                    document.getElementById('status').value = data.status;
                    document.getElementById('tool_order').value = data.tool_order || 0;
                    document.getElementById('is_featured').checked = data.is_featured == 1;
                    document.getElementById('editModal').style.display = 'flex';
                })
                .catch(error => console.error('Error:', error));
        }
        
        function closeModal() {
            document.getElementById('editModal').style.display = 'none';
        }
        
        // Icon selector
        document.querySelectorAll('.icon-option').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('tool_icon').value = btn.dataset.icon;
            });
        });
        
        // Color selector
        document.querySelectorAll('.color-option').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('icon_color').value = btn.dataset.color;
            });
        });
        
        // Close modal when clicking outside
        window.onclick = function(event) {
            if (event.target === document.getElementById('editModal')) {
                closeModal();
            }
        }
    </script>
</body>
</html>