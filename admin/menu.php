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

// Create menus table if not exists
db()->exec("CREATE TABLE IF NOT EXISTS `menus` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `name` varchar(100) NOT NULL,
    `location` varchar(50) DEFAULT 'header',
    `url` varchar(255) DEFAULT NULL,
    `icon` varchar(50) DEFAULT NULL,
    `parent_id` int(11) DEFAULT 0,
    `order` int(11) DEFAULT 0,
    `status` tinyint(1) DEFAULT 1,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$message = '';

// Handle delete
if (isset($_GET['delete'])) {
    db()->prepare("DELETE FROM menus WHERE id = ?")->execute([(int)$_GET['delete']]);
    $message = "Menu deleted successfully!";
    header("Location: menu.php?msg=deleted");
    exit;
}

// Handle add
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['add_menu'])) {
    $stmt = db()->prepare("INSERT INTO menus (name, location, url, icon, `order`) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$_POST['name'], $_POST['location'], $_POST['url'], $_POST['icon'], $_POST['order']]);
    $message = "Menu added successfully!";
}

// Handle update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_menu'])) {
    $stmt = db()->prepare("UPDATE menus SET name=?, location=?, url=?, icon=?, `order`=? WHERE id=?");
    $stmt->execute([$_POST['name'], $_POST['location'], $_POST['url'], $_POST['icon'], $_POST['order'], $_POST['menu_id']]);
    $message = "Menu updated successfully!";
}

// Handle order update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_order'])) {
    foreach ($_POST['order'] as $id => $order) {
        db()->prepare("UPDATE menus SET `order` = ? WHERE id = ?")->execute([$order, $id]);
    }
    $message = "Menu order updated!";
}

// Get all menus
$menus = db()->query("SELECT * FROM menus ORDER BY location, `order` ASC")->fetchAll();
?>
<!DOCTYPE html>
<html>
<head>
    <title>Menu Manager</title>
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
        .admin-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .btn { padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; }
        table { width: 100%; background: white; border-radius: 8px; overflow: hidden; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        .alert { padding: 12px; background: #d1fae5; color: #065f46; border-radius: 5px; margin-bottom: 20px; }
        .modal { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 10px; width: 500px; max-width: 90%; padding: 25px; }
        .modal-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
        .form-group input, .form-group select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 5px; }
        .edit-btn { background: #f59e0b; color: white; padding: 5px 10px; border-radius: 5px; text-decoration: none; margin-right: 5px; }
        .delete-btn { background: #ef4444; color: white; padding: 5px 10px; border-radius: 5px; text-decoration: none; }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        <main class="admin-main">
            <div class="admin-header">
                <h1><i class="fas fa-bars"></i> Menu Manager</h1>
                <button class="btn" onclick="showAddModal()">+ Add New Menu</button>
            </div>
            <?php if ($message): ?>
                <div class="alert"><?php echo $message; ?></div>
            <?php endif; ?>
            
            <form method="POST">
                <table>
                    <thead>
                        <tr><th width="50">Order</th><th width="50">Icon</th><th>Name</th><th>Location</th><th>URL</th><th width="120">Actions</th></tr>
                    </thead>
                    <tbody>
                        <?php if (empty($menus)): ?>
                            <tr><td colspan="6" style="text-align: center;">No menus found. Click "Add New Menu" to create one.</td></tr>
                        <?php else: ?>
                            <?php foreach ($menus as $menu): ?>
                            <tr>
                                <td><input type="number" name="order[<?php echo $menu['id']; ?>]" value="<?php echo $menu['order']; ?>" style="width: 60px;"></td>
                                <td><i class="<?php echo $menu['icon'] ?: 'fas fa-link'; ?>"></i></td>
                                <td><strong><?php echo htmlspecialchars($menu['name']); ?></strong></td>
                                <td><span class="badge" style="background: <?php echo $menu['location'] == 'header' ? '#667eea' : '#10b981'; ?>; color: white; padding: 3px 10px; border-radius: 20px; font-size: 12px;"><?php echo ucfirst($menu['location']); ?></span></td>
                                <td><code><?php echo $menu['url']; ?></code></td>
                                <td>
                                    <button type="button" class="edit-btn" onclick="editMenu(<?php echo $menu['id']; ?>, '<?php echo addslashes($menu['name']); ?>', '<?php echo $menu['location']; ?>', '<?php echo addslashes($menu['url']); ?>', '<?php echo $menu['icon']; ?>', <?php echo $menu['order']; ?>)">Edit</button>
                                    <a href="?delete=<?php echo $menu['id']; ?>" class="delete-btn" onclick="return confirm('Delete this menu?')">Delete</a>
                                </td>
                            </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
                <button type="submit" name="update_order" class="btn" style="margin-top: 20px;">Save Order</button>
            </form>
        </main>
    </div>
    
    <!-- Add Menu Modal -->
    <div id="addModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add Menu Item</h3>
                <button onclick="closeAddModal()" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
            </div>
            <form method="POST">
                <div class="form-group">
                    <label>Menu Name</label>
                    <input type="text" name="name" placeholder="e.g., Home, About, Tools" required>
                </div>
                <div class="form-group">
                    <label>URL</label>
                    <input type="text" name="url" placeholder="e.g., / or /about or https://example.com">
                </div>
                <div class="form-group">
                    <label>Icon Class</label>
                    <input type="text" name="icon" placeholder="e.g., fas fa-home">
                </div>
                <div class="form-group">
                    <label>Location</label>
                    <select name="location">
                        <option value="header">Header Menu</option>
                        <option value="footer">Footer Menu</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Order</label>
                    <input type="number" name="order" value="0">
                </div>
                <button type="submit" name="add_menu" class="btn">Add Menu</button>
            </form>
        </div>
    </div>
    
    <!-- Edit Menu Modal -->
    <div id="editModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Edit Menu Item</h3>
                <button onclick="closeEditModal()" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
            </div>
            <form method="POST">
                <input type="hidden" name="menu_id" id="edit_menu_id">
                <div class="form-group">
                    <label>Menu Name</label>
                    <input type="text" name="name" id="edit_name" required>
                </div>
                <div class="form-group">
                    <label>URL</label>
                    <input type="text" name="url" id="edit_url">
                </div>
                <div class="form-group">
                    <label>Icon Class</label>
                    <input type="text" name="icon" id="edit_icon">
                </div>
                <div class="form-group">
                    <label>Location</label>
                    <select name="location" id="edit_location">
                        <option value="header">Header Menu</option>
                        <option value="footer">Footer Menu</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Order</label>
                    <input type="number" name="order" id="edit_order">
                </div>
                <button type="submit" name="update_menu" class="btn">Update Menu</button>
            </form>
        </div>
    </div>
    
    <script>
        function showAddModal() { document.getElementById('addModal').style.display = 'flex'; }
        function closeAddModal() { document.getElementById('addModal').style.display = 'none'; }
        
        function editMenu(id, name, location, url, icon, order) {
            document.getElementById('edit_menu_id').value = id;
            document.getElementById('edit_name').value = name;
            document.getElementById('edit_url').value = url;
            document.getElementById('edit_icon').value = icon;
            document.getElementById('edit_location').value = location;
            document.getElementById('edit_order').value = order;
            document.getElementById('editModal').style.display = 'flex';
        }
        function closeEditModal() { document.getElementById('editModal').style.display = 'none'; }
        
        // Close modals when clicking outside
        window.onclick = function(event) {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        }
    </script>
</body>
</html>