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

// Define upload directory
$upload_dir = dirname(__DIR__) . '/uploads/blog/';
if (!is_dir($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

// Handle delete
if (isset($_GET['delete'])) {
    $id = (int)$_GET['delete'];
    
    $stmt = db()->prepare("SELECT featured_image FROM blog_posts WHERE id = ?");
    $stmt->execute([$id]);
    $post = $stmt->fetch();
    
    if ($post && $post['featured_image'] && file_exists($upload_dir . $post['featured_image'])) {
        unlink($upload_dir . $post['featured_image']);
    }
    
    $stmt = db()->prepare("DELETE FROM blog_posts WHERE id = ?");
    $stmt->execute([$id]);
    $message = 'Post deleted successfully!';
    header("Location: blog.php?msg=deleted");
    exit;
}

// Handle create/update - SIMPLIFIED VERSION
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $title = sanitize($_POST['title']);
        $slug = createSlug($title);
        $content = $_POST['content'];
        $excerpt = sanitize($_POST['excerpt']);
        $meta_title = sanitize($_POST['meta_title']);
        $meta_description = sanitize($_POST['meta_description']);
        $status = $_POST['status'];
        $author = sanitize($_POST['author']);
        
        // Calculate read time
        $word_count = str_word_count(strip_tags($content));
        $read_time = max(1, ceil($word_count / 200));
        
        // Handle featured image upload
        $featured_image = '';
        if (isset($_FILES['featured_image']) && $_FILES['featured_image']['error'] === UPLOAD_ERR_OK) {
            $allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
            $filename = time() . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '', basename($_FILES['featured_image']['name']));
            $file_ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
            
            if (in_array($file_ext, $allowed) && $_FILES['featured_image']['size'] <= 5242880) {
                if (move_uploaded_file($_FILES['featured_image']['tmp_name'], $upload_dir . $filename)) {
                    $featured_image = $filename;
                }
            }
        }
        
        if (isset($_POST['post_id']) && !empty($_POST['post_id'])) {
            // UPDATE existing post
            $id = (int)$_POST['post_id'];
            
            $sql = "UPDATE blog_posts SET 
                    title = ?, 
                    slug = ?, 
                    content = ?, 
                    excerpt = ?, 
                    meta_title = ?, 
                    meta_description = ?, 
                    status = ?,
                    author = ?, 
                    read_time = ?,
                    updated_at = NOW()";
            $params = [$title, $slug, $content, $excerpt, $meta_title, $meta_description, $status, $author, $read_time];
            
            if ($featured_image) {
                // Delete old image
                $stmt = db()->prepare("SELECT featured_image FROM blog_posts WHERE id = ?");
                $stmt->execute([$id]);
                $old = $stmt->fetch();
                if ($old && $old['featured_image'] && file_exists($upload_dir . $old['featured_image'])) {
                    unlink($upload_dir . $old['featured_image']);
                }
                $sql .= ", featured_image = ?";
                $params[] = $featured_image;
            }
            
            $sql .= " WHERE id = ?";
            $params[] = $id;
            
            $stmt = db()->prepare($sql);
            $stmt->execute($params);
            $message = 'Post updated successfully!';
            
        } else {
            // CREATE new post
            $stmt = db()->prepare("INSERT INTO blog_posts 
                (title, slug, content, excerpt, featured_image, meta_title, meta_description, status, author, read_time, created_by, created_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())");
            $stmt->execute([
                $title, $slug, $content, $excerpt, $featured_image, $meta_title, $meta_description, 
                $status, $author, $read_time, $_SESSION['user_id']
            ]);
            $message = 'Post created successfully!';
        }
        
        header("Location: blog.php?msg=success");
        exit;
        
    } catch (Exception $e) {
        $error = "Error: " . $e->getMessage();
    }
}

if (isset($_GET['msg'])) {
    if ($_GET['msg'] == 'success') {
        $message = 'Post saved successfully!';
    }
    if ($_GET['msg'] == 'deleted') {
        $message = 'Post deleted successfully!';
    }
}

$posts = db()->query("SELECT * FROM blog_posts ORDER BY created_at DESC")->fetchAll();
$page_title = 'Blog Management';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $page_title; ?></title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; min-height: 100vh; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; position: fixed; height: 100vh; overflow-y: auto; }
        .sidebar-header { padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); text-align: center; }
        .sidebar-nav a { display: flex; align-items: center; gap: 12px; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; }
        .sidebar-nav a:hover { background: rgba(255,255,255,0.1); color: white; }
        .admin-main { flex: 1; margin-left: 280px; padding: 20px; }
        .admin-header { display: flex; justify-content: space-between; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 2px solid #ddd; }
        .btn { padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; }
        .btn-sm { padding: 5px 10px; font-size: 12px; }
        .btn-danger { background: #ef4444; }
        .posts-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; }
        .post-card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .post-image { height: 200px; overflow: hidden; background: #f0f0f0; }
        .post-image img { width: 100%; height: 100%; object-fit: cover; }
        .post-content { padding: 20px; }
        .post-title { font-size: 18px; margin-bottom: 10px; }
        .post-excerpt { font-size: 13px; color: #666; margin-bottom: 15px; }
        .post-meta { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 12px; color: #999; }
        .status-badge { display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 11px; }
        .status-published { background: #d1fae5; color: #065f46; }
        .status-draft { background: #fef3c7; color: #92400e; }
        .alert { padding: 12px; border-radius: 5px; margin-bottom: 20px; }
        .alert-success { background: #d1fae5; color: #065f46; }
        .alert-error { background: #fee2e2; color: #991b1b; }
        .modal { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 10px; max-width: 800px; width: 90%; max-height: 85vh; overflow-y: auto; }
        .modal-header { padding: 20px; border-bottom: 1px solid #ddd; display: flex; justify-content: space-between; }
        .modal-body { padding: 20px; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 5px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        .image-preview { margin-top: 10px; max-width: 150px; }
        .image-preview img { width: 100%; border-radius: 5px; }
        @media (max-width: 768px) { .admin-sidebar { transform: translateX(-100%); } .admin-main { margin-left: 0; } .form-row { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        <main class="admin-main">
            <div class="admin-header">
                <h1>Blog Management</h1>
                <button class="btn" onclick="showCreateModal()">+ New Post</button>
            </div>
            
            <?php if ($message): ?>
                <div class="alert alert-success"><?php echo $message; ?></div>
            <?php endif; ?>
            <?php if ($error): ?>
                <div class="alert alert-error"><?php echo $error; ?></div>
            <?php endif; ?>
            
            <div class="posts-grid">
                <?php foreach ($posts as $post): ?>
                <div class="post-card">
                    <div class="post-image">
                        <?php if ($post['featured_image'] && file_exists($upload_dir . $post['featured_image'])): ?>
                            <img src="<?php echo SITE_URL; ?>uploads/blog/<?php echo $post['featured_image']; ?>" alt="<?php echo htmlspecialchars($post['title']); ?>">
                        <?php else: ?>
                            <div style="display: flex; align-items: center; justify-content: center; height: 100%;"><i class="fas fa-image" style="font-size: 40px; color: #ccc;"></i></div>
                        <?php endif; ?>
                    </div>
                    <div class="post-content">
                        <div class="post-meta">
                            <span><?php echo date('M d, Y', strtotime($post['created_at'])); ?></span>
                            <span class="status-badge status-<?php echo $post['status']; ?>"><?php echo ucfirst($post['status']); ?></span>
                        </div>
                        <h3 class="post-title"><?php echo htmlspecialchars($post['title']); ?></h3>
                        <p class="post-excerpt"><?php echo substr($post['excerpt'] ?: strip_tags($post['content']), 0, 100); ?>...</p>
                        <div class="post-meta">
                            <span><i class="far fa-eye"></i> <?php echo number_format($post['views']); ?> views</span>
                            <span><i class="far fa-clock"></i> <?php echo $post['read_time'] ?: 1; ?> min read</span>
                        </div>
                        <div>
                            <button class="btn btn-sm" onclick="editPost(<?php echo $post['id']; ?>)">Edit</button>
                            <a href="?delete=<?php echo $post['id']; ?>" class="btn btn-sm btn-danger" onclick="return confirm('Delete?')">Delete</a>
                            <a href="/blog/<?php echo $post['slug']; ?>" target="_blank" class="btn btn-sm">View</a>
                        </div>
                    </div>
                </div>
                <?php endforeach; ?>
            </div>
        </main>
    </div>
    
    <div id="postModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3 id="modalTitle">Create Post</h3>
                <button onclick="closeModal()" style="background: none; border: none; font-size: 24px;">&times;</button>
            </div>
            <form method="POST" enctype="multipart/form-data" id="postForm">
                <input type="hidden" name="post_id" id="post_id">
                <div class="modal-body">
                    <div class="form-group">
                        <label>Title</label>
                        <input type="text" name="title" id="title" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Author</label>
                            <input type="text" name="author" id="author">
                        </div>
                        <div class="form-group">
                            <label>Status</label>
                            <select name="status" id="status">
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Featured Image</label>
                        <input type="file" name="featured_image" id="featured_image" accept="image/*">
                        <div id="imagePreview" class="image-preview"></div>
                    </div>
                    <div class="form-group">
                        <label>Excerpt</label>
                        <textarea name="excerpt" id="excerpt" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Content</label>
                        <div id="editor" style="height: 250px;"></div>
                        <textarea name="content" id="content" style="display: none;"></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>SEO Title</label>
                            <input type="text" name="meta_title" id="meta_title">
                        </div>
                        <div class="form-group">
                            <label>SEO Description</label>
                            <textarea name="meta_description" id="meta_description" rows="2"></textarea>
                        </div>
                    </div>
                </div>
                <div style="padding: 20px; border-top: 1px solid #ddd;">
                    <button type="submit" class="btn">Save</button>
                </div>
            </form>
        </div>
    </div>
    
    <script src="https://cdn.quilljs.com/1.3.6/quill.min.js"></script>
    <script>
        var quill = new Quill('#editor', { theme: 'snow', placeholder: 'Write your post...' });
        
        function showCreateModal() {
            document.getElementById('modalTitle').innerText = 'Create Post';
            document.getElementById('post_id').value = '';
            document.getElementById('title').value = '';
            document.getElementById('author').value = '';
            document.getElementById('excerpt').value = '';
            document.getElementById('meta_title').value = '';
            document.getElementById('meta_description').value = '';
            document.getElementById('status').value = 'draft';
            document.getElementById('imagePreview').innerHTML = '';
            quill.setContents([]);
            document.getElementById('postModal').style.display = 'flex';
        }
        
        function editPost(id) {
            fetch(`get-post.php?id=${id}`)
                .then(r => r.json())
                .then(data => {
                    document.getElementById('modalTitle').innerText = 'Edit Post';
                    document.getElementById('post_id').value = data.id;
                    document.getElementById('title').value = data.title;
                    document.getElementById('author').value = data.author || '';
                    document.getElementById('excerpt').value = data.excerpt || '';
                    document.getElementById('meta_title').value = data.meta_title || '';
                    document.getElementById('meta_description').value = data.meta_description || '';
                    document.getElementById('status').value = data.status;
                    if (data.featured_image) {
                        document.getElementById('imagePreview').innerHTML = `<img src="/uploads/blog/${data.featured_image}">`;
                    }
                    quill.root.innerHTML = data.content;
                    document.getElementById('postModal').style.display = 'flex';
                });
        }
        
        function closeModal() { document.getElementById('postModal').style.display = 'none'; }
        
        document.getElementById('featured_image').addEventListener('change', function(e) {
            const preview = document.getElementById('imagePreview');
            preview.innerHTML = '';
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) { preview.innerHTML = `<img src="${e.target.result}">`; };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
        
        document.getElementById('postForm').addEventListener('submit', function() {
            document.getElementById('content').value = quill.root.innerHTML;
        });
    </script>
</body>
</html>