<?php
require_once 'includes/config.php';
require_once 'includes/db.php';
require_once 'includes/functions.php';

$page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
$limit = 9;
$offset = ($page - 1) * $limit;

$stmt = db()->prepare("SELECT * FROM blog_posts WHERE status = 'published' ORDER BY created_at DESC LIMIT ? OFFSET ?");
$stmt->execute([$limit, $offset]);
$posts = $stmt->fetchAll();

$total_posts = db()->query("SELECT COUNT(*) FROM blog_posts WHERE status = 'published'")->fetchColumn();
$total_pages = ceil($total_posts / $limit);

$site_logo = getSetting('site_logo', '');
$footer_text = getSetting('footer_text', '© 2025 PDF Tools Suite. All rights reserved.');

$page_title = 'Blog - PDF Tools Suite';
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
        body { font-family: 'Inter', sans-serif; background: #f5f5f5; display: flex; flex-direction: column; min-height: 100vh; }
        
        .header { background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); padding: 15px 0; position: sticky; top: 0; width: 100%; z-index: 1000; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
        .logo a { font-size: 24px; font-weight: 800; text-decoration: none; background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .logo img { max-height: 45px; width: auto; }
        .nav-actions { float: right; margin-top: -40px; }
        .btn { display: inline-block; padding: 8px 20px; border-radius: 8px; text-decoration: none; font-weight: 500; margin-left: 10px; }
        .btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .btn-outline { border: 1px solid #667eea; color: #667eea; background: white; }
        
        .blog-hero { background: linear-gradient(135deg, #dc2626 0%, #51DC8B 100%); padding: 40px 0 40px; color: white; text-align: center; }
        .blog-hero h1 { font-size: 48px; margin-bottom: 15px; }
        .blog-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 2fr)); gap: 30px; padding: 60px 0; flex: 1; }
        .blog-card { background: white; border-radius: 15px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.1); transition: transform 0.3s; }
        .blog-card:hover { transform: translateY(-5px); }
        .blog-image { height: 220px; overflow: hidden; background: #f0f0f0; display: flex; align-items: center; justify-content: center; }
        .blog-image img { width: 100%; height: 100%; object-fit: cover; }
        .blog-image .no-image { text-align: center; color: #999; }
        .blog-content { padding: 25px; }
        .blog-meta { display: flex; gap: 15px; margin-bottom: 15px; font-size: 13px; color: #666; }
        .blog-title { font-size: 20px; margin-bottom: 12px; }
        .blog-title a { color: #333; text-decoration: none; }
        .blog-title a:hover { color: #667eea; }
        .blog-excerpt { color: #666; line-height: 1.6; margin-bottom: 15px; }
        .read-more { color: #667eea; text-decoration: none; font-weight: 500; }
        .pagination { display: flex; justify-content: center; gap: 10px; margin: 40px 0; }
        .page-link { padding: 10px 15px; background: white; border-radius: 8px; text-decoration: none; color: #333; }
        .page-link.active { background: #667eea; color: white; }
        
        /* Simple Footer */
        .simple-footer {
            background: #0f172a;
            color: #94a3b8;
            text-align: center;
            padding: 20px 0;
            margin-top: 40px;
        }
        .simple-footer a {
            color: #94a3b8;
            text-decoration: none;
            margin: 0 10px;
        }
        .simple-footer a:hover {
            color: #667eea;
        }
        
        @media (max-width: 768px) {
            .blog-grid { grid-template-columns: 1fr; }
            .blog-hero h1 { font-size: 32px; }
        }
    </style>
</head>
<body>
    <header class="header">
        <div class="container">
            <div class="logo">
                <a href="<?php echo SITE_URL; ?>">
                    <?php if ($site_logo): ?>
                        <img src="<?php echo $site_logo; ?>" alt="Logo">
                    <?php else: ?>
                        PDF Tools Suite
                    <?php endif; ?>
                </a>
            </div>
            <div class="nav-actions">
                <?php if (isset($_SESSION['user_id'])): ?>
                    <a href="/user/dashboard.php" class="btn btn-primary">Dashboard</a>
                    <a href="/logout.php" class="btn btn-outline">Logout</a>
                <?php else: ?>
                    <a href="/user/login.php" class="btn btn-outline">Login</a>
                    <a href="/user/register.php" class="btn btn-primary">Sign Up</a>
                <?php endif; ?>
            </div>
        </div>
    </header>
    
    <section class="blog-hero">
        <div class="container">
            <h1>Our Blog</h1>
            <p>Tips, tutorials, and insights about PDF management</p>
        </div>
    </section>
    
    <div class="container">
        <div class="blog-grid">
            <?php foreach ($posts as $post): ?>
            <div class="blog-card">
                <div class="blog-image">
                    <?php if ($post['featured_image'] && file_exists('uploads/blog/' . $post['featured_image'])): ?>
                        <img src="uploads/blog/<?php echo $post['featured_image']; ?>" alt="<?php echo htmlspecialchars($post['featured_image_alt'] ?: $post['title']); ?>">
                    <?php else: ?>
                        <div class="no-image">
                            <i class="fas fa-file-alt" style="font-size: 40px;"></i>
                        </div>
                    <?php endif; ?>
                </div>
                <div class="blog-content">
                    <div class="blog-meta">
                        <span><i class="far fa-calendar"></i> <?php echo date('M d, Y', strtotime($post['created_at'])); ?></span>
                        <span><i class="far fa-clock"></i> <?php echo $post['read_time'] ?: 1; ?> min read</span>
                    </div>
                    <h3 class="blog-title">
                        <a href="blog/<?php echo $post['slug']; ?>"><?php echo htmlspecialchars($post['title']); ?></a>
                    </h3>
                    <p class="blog-excerpt"><?php echo htmlspecialchars($post['excerpt'] ?: substr(strip_tags($post['content']), 0, 120)); ?>...</p>
                    <a href="blog/<?php echo $post['slug']; ?>" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>
                </div>
            </div>
            <?php endforeach; ?>
        </div>
        
        <?php if ($total_pages > 1): ?>
        <div class="pagination">
            <?php for ($i = 1; $i <= $total_pages; $i++): ?>
                <a href="?page=<?php echo $i; ?>" class="page-link <?php echo $i == $page ? 'active' : ''; ?>"><?php echo $i; ?></a>
            <?php endfor; ?>
        </div>
        <?php endif; ?>
    </div>
    
    <!-- Simple Footer Bar -->
    <footer class="simple-footer">
        <div class="container">
            <p><?php echo $footer_text; ?></p>
            
        </div>
    </footer>
</body>
</html>