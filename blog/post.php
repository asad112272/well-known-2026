<?php
require_once '../includes/config.php';
require_once '../includes/db.php';
require_once '../includes/functions.php';

// Get footer text and logo
$footer_text = getSetting('footer_text', '© 2025 PDF Tools Suite. All rights reserved.');
$site_logo = getSetting('site_logo', '');

// Get slug from URL
$slug = isset($_GET['slug']) ? $_GET['slug'] : '';

if (empty($slug)) {
    header('Location: /blog.php');
    exit;
}

// Get post from database
$stmt = db()->prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'");
$stmt->execute([$slug]);
$post = $stmt->fetch();

if (!$post) {
    header('HTTP/1.0 404 Not Found');
    die('<h1>Post Not Found</h1><p>The blog post you are looking for does not exist.</p><a href="/blog.php">Back to Blog</a>');
}

// Update view count
$stmt = db()->prepare("UPDATE blog_posts SET views = views + 1 WHERE id = ?");
$stmt->execute([$post['id']]);

$page_title = $post['meta_title'] ?: $post['title'];
$page_description = $post['meta_description'] ?: substr(strip_tags($post['content']), 0, 160);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($page_title); ?></title>
    <meta name="description" content="<?php echo htmlspecialchars($page_description); ?>">
    
    <meta property="og:title" content="<?php echo htmlspecialchars($post['title']); ?>">
    <meta property="og:description" content="<?php echo htmlspecialchars($post['excerpt'] ?: $page_description); ?>">
    <?php 
    $image_url = '';
    if ($post['og_image'] && file_exists('../uploads/blog/' . $post['og_image'])) {
        $image_url = SITE_URL . 'uploads/blog/' . $post['og_image'];
    } elseif ($post['featured_image'] && file_exists('../uploads/blog/' . $post['featured_image'])) {
        $image_url = SITE_URL . 'uploads/blog/' . $post['featured_image'];
    }
    if ($image_url): ?>
    <meta property="og:image" content="<?php echo $image_url; ?>">
    <?php endif; ?>
    <meta property="og:type" content="article">
    <meta property="article:published_time" content="<?php echo $post['created_at']; ?>">
    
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
        
        .post-hero { background: linear-gradient(135deg, #dc2626 0%, #764ba2 100%); padding: 70px 0 60px; color: white; text-align: center; }
        .post-hero h1 { font-size: 38px; margin-bottom: 15px; }
        
        .post-container { max-width: 900px; margin: -50px auto 50px; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.1); flex: 1; }
        .post-meta { display: flex; gap: 20px; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #eee; color: #666; font-size: 14px; flex-wrap: wrap; }
        .post-featured-image {padding:40px; margin: -40px -40px 30px -40px; border-radius: 20px 20px 0 0; overflow: hidden; max-height: 400px; }
        .post-featured-image img { width: 100%; height: auto; }
        .post-content { font-size: 18px; line-height: 1.8; color: #333; }
        .post-content h2 { font-size: 28px; margin: 30px 0 15px; }
        .post-content h3 { font-size: 24px; margin: 25px 0 10px; }
        .post-content p { margin-bottom: 20px; }
        
        .share-buttons { display: flex; gap: 10px; margin-top: 30px; padding-top: 30px; border-top: 1px solid #eee; flex-wrap: wrap; align-items: center; }
        .share-btn { padding: 8px 20px; border-radius: 8px; color: white; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; }
        .share-facebook { background: #1877f2; }
        .share-twitter { background: #1da1f2; }
        .share-linkedin { background: #0077b5; }
        .share-whatsapp { background: #25d366; }
        
        .post-navigation { margin-top: 40px; padding-top: 30px; border-top: 1px solid #eee; display: flex; justify-content: space-between; }
        .nav-link { color: #667eea; text-decoration: none; }
        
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
            .post-hero h1 { font-size: 32px; }
            .post-container { margin: -30px 20px 30px; padding: 20px; }
            .post-featured-image { margin: -20px -20px 20px -20px; }
            .share-buttons { justify-content: center; }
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
    
    <section class="post-hero">
        <div class="container">
            <h1><?php echo htmlspecialchars($post['title']); ?></h1>
        </div>
    </section>
    
    <div class="post-container">
        <div class="post-meta">
            <span><i class="far fa-calendar"></i> <?php echo date('F d, Y', strtotime($post['created_at'])); ?></span>
            <span><i class="far fa-clock"></i> <?php echo $post['read_time'] ?: 1; ?> min read</span>
            <span><i class="far fa-eye"></i> <?php echo number_format($post['views']); ?> views</span>
            <?php if ($post['author']): ?>
            <span><i class="far fa-user"></i> <?php echo htmlspecialchars($post['author']); ?></span>
            <?php endif; ?>
        </div>
        
        <?php if ($post['featured_image'] && file_exists('../uploads/blog/' . $post['featured_image'])): ?>
        <div class="post-featured-image">
            <img src="<?php echo SITE_URL; ?>uploads/blog/<?php echo $post['featured_image']; ?>" alt="<?php echo htmlspecialchars($post['featured_image_alt'] ?: $post['title']); ?>">
        </div>
        <?php endif; ?>
        
        <div class="post-content">
            <?php echo $post['content']; ?>
        </div>
        
        <div class="share-buttons">
            <span>Share this article:</span>
            <a href="https://www.facebook.com/sharer/sharer.php?u=<?php echo urlencode(SITE_URL . 'blog/' . $post['slug']); ?>" target="_blank" class="share-btn share-facebook">
                <i class="fab fa-facebook-f"></i> Facebook
            </a>
            <a href="https://twitter.com/intent/tweet?url=<?php echo urlencode(SITE_URL . 'blog/' . $post['slug']); ?>&text=<?php echo urlencode($post['title']); ?>" target="_blank" class="share-btn share-twitter">
                <i class="fab fa-twitter"></i> Twitter
            </a>
            <a href="https://www.linkedin.com/shareArticle?mini=true&url=<?php echo urlencode(SITE_URL . 'blog/' . $post['slug']); ?>" target="_blank" class="share-btn share-linkedin">
                <i class="fab fa-linkedin-in"></i> LinkedIn
            </a>
            <a href="https://wa.me/?text=<?php echo urlencode($post['title'] . ' - ' . SITE_URL . 'blog/' . $post['slug']); ?>" target="_blank" class="share-btn share-whatsapp">
                <i class="fab fa-whatsapp"></i> WhatsApp
            </a>
        </div>
        
        <div class="post-navigation">
            <a href="/blog.php" class="nav-link">← Back to Blog</a>
            <a href="/" class="nav-link">Home →</a>
        </div>
    </div>
    
    <!-- Simple Footer Bar -->
    <footer class="simple-footer">
        <div class="container">
            <p><?php echo $footer_text; ?></p>
            
        </div>
    </footer>
</body>
</html>