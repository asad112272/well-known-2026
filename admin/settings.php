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

// Handle settings save
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Save text settings - ADD ALL YOUR SETTINGS FIELDS HERE
        $text_settings = [
            'site_title', 'hero_title', 'hero_subtitle', 'hero_cta_text', 'footer_text',
            'meta_keywords', 'meta_author', 'header_ads_code', 'sidebar_ads_code', 
            'footer_ads_code', 'between_posts_ads', 'google_analytics', 'facebook_pixel',
            'custom_css', 'custom_js', 'robots_txt'
        ];
        
        foreach ($text_settings as $setting) {
            if (isset($_POST[$setting])) {
                updateSetting($setting, $_POST[$setting]);
            }
        }
        
        // Save tool content settings
        $tools = db()->query("SELECT * FROM tools WHERE status = 'active'")->fetchAll();
        foreach ($tools as $tool) {
            $content_key = 'tool_content_' . $tool['slug'];
            if (isset($_POST[$content_key])) {
                updateSetting($content_key, $_POST[$content_key]);
            }
        }
        
        // Handle logo upload
        if (isset($_FILES['site_logo']) && $_FILES['site_logo']['error'] === UPLOAD_ERR_OK) {
            $upload_dir = dirname(__DIR__) . '/uploads/';
            if (!is_dir($upload_dir)) mkdir($upload_dir, 0777, true);
            
            $filename = 'logo_' . time() . '.' . strtolower(pathinfo($_FILES['site_logo']['name'], PATHINFO_EXTENSION));
            if (move_uploaded_file($_FILES['site_logo']['tmp_name'], $upload_dir . $filename)) {
                updateSetting('site_logo', SITE_URL . 'uploads/' . $filename);
            }
        }
        
        // Handle favicon upload
        if (isset($_FILES['site_favicon']) && $_FILES['site_favicon']['error'] === UPLOAD_ERR_OK) {
            $upload_dir = dirname(__DIR__) . '/uploads/';
            $filename = 'favicon_' . time() . '.' . strtolower(pathinfo($_FILES['site_favicon']['name'], PATHINFO_EXTENSION));
            if (move_uploaded_file($_FILES['site_favicon']['tmp_name'], $upload_dir . $filename)) {
                updateSetting('site_favicon', SITE_URL . 'uploads/' . $filename);
            }
        }
        
        $message = 'Settings saved successfully!';
        
        // Generate robots.txt
        $robots = $_POST['robots_txt'] ?: "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /includes/\nSitemap: " . SITE_URL . "sitemap.xml";
        file_put_contents(dirname(__DIR__) . '/robots.txt', $robots);
        
    } catch (Exception $e) {
        $error = 'Error: ' . $e->getMessage();
    }
}

// Get current settings
$settings = [];
$stmt = db()->query("SELECT * FROM settings");
while ($row = $stmt->fetch()) {
    $settings[$row['setting_key']] = $row['setting_value'];
}

$tools = db()->query("SELECT * FROM tools WHERE status = 'active' ORDER BY name ASC")->fetchAll();
$page_title = 'Settings - Admin Panel';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $page_title; ?></title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; }
        .admin-wrapper { display: flex; min-height: 100vh; }
        .admin-sidebar { width: 280px; background: #1f2937; color: white; position: fixed; height: 100vh; overflow-y: auto; }
        .sidebar-header { padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); text-align: center; }
        .sidebar-nav a { display: flex; align-items: center; gap: 12px; padding: 12px 24px; color: rgba(255,255,255,0.8); text-decoration: none; transition: all 0.3s; }
        .sidebar-nav a:hover, .sidebar-nav a.active { background: rgba(255,255,255,0.1); color: white; }
        .admin-main { flex: 1; margin-left: 280px; padding: 20px; }
        .admin-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb; }
        .btn { padding: 10px 20px; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        .btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .form-section { background: white; border-radius: 12px; padding: 25px; margin-bottom: 25px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .form-section h3 { margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #e5e7eb; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 500; color: #333; }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; }
        .form-group textarea { font-family: monospace; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .image-preview { margin-top: 10px; max-width: 150px; }
        .image-preview img { max-width: 100%; border-radius: 8px; }
        .alert { padding: 12px 15px; border-radius: 8px; margin-bottom: 20px; }
        .alert-success { background: #d1fae5; color: #065f46; border-left: 4px solid #10b981; }
        .alert-error { background: #fee2e2; color: #991b1b; border-left: 4px solid #ef4444; }
        .tabs { display: flex; gap: 10px; margin-bottom: 25px; flex-wrap: wrap; }
        .tab-btn { padding: 10px 20px; background: white; border: none; border-radius: 8px; cursor: pointer; transition: all 0.3s; }
        .tab-btn.active { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .tab-content { display: none; }
        .tab-content.active { display: block; }
        @media (max-width: 768px) {
            .admin-sidebar { transform: translateX(-100%); }
            .admin-main { margin-left: 0; }
            .form-row { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="admin-wrapper">
        <?php include 'sidebar.php'; ?>
        
        <main class="admin-main">
            <div class="admin-header">
                <h1><i class="fas fa-cog"></i> Site Settings</h1>
            </div>
            
            <?php if ($message): ?>
                <div class="alert alert-success"><?php echo $message; ?></div>
            <?php endif; ?>
            <?php if ($error): ?>
                <div class="alert alert-error"><?php echo $error; ?></div>
            <?php endif; ?>
            
            <div class="tabs">
                <button class="tab-btn active" data-tab="general">General</button>
                <button class="tab-btn" data-tab="logo">Logo & Favicon</button>
                <button class="tab-btn" data-tab="hero">Hero Section</button>
                <button class="tab-btn" data-tab="ads">AdSense & Ads</button>
                <button class="tab-btn" data-tab="seo">SEO & Analytics</button>
                <button class="tab-btn" data-tab="tools-content">Tools Content</button>
                <button class="tab-btn" data-tab="custom">Custom Code</button>
            </div>
            
            <form method="POST" enctype="multipart/form-data">
                <!-- General Settings Tab -->
                <div class="tab-content active" id="general-tab">
                    <div class="form-section">
                        <h3>General Settings</h3>
                        <div class="form-group">
                            <label>Site Title</label>
                            <input type="text" name="site_title" value="<?php echo htmlspecialchars($settings['site_title'] ?? 'PDF Tools Suite'); ?>">
                        </div>
                        <div class="form-group">
                            <label>Footer Text</label>
                            <textarea name="footer_text" rows="3"><?php echo htmlspecialchars($settings['footer_text'] ?? '© 2025 PDF Tools Suite. All rights reserved.'); ?></textarea>
                        </div>
                        <div class="form-group">
                            <label>Robots.txt Content</label>
                            <textarea name="robots_txt" rows="5"><?php echo htmlspecialchars($settings['robots_txt'] ?? "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /includes/\nSitemap: " . SITE_URL . "sitemap.xml"); ?></textarea>
                            <small>This will be saved as robots.txt in your root directory</small>
                        </div>
                    </div>
                </div>
                
                <!-- Logo & Favicon Tab -->
                <div class="tab-content" id="logo-tab">
                    <div class="form-section">
                        <h3>Logo Settings</h3>
                        <div class="form-group">
                            <label>Site Logo</label>
                            <input type="file" name="site_logo" accept="image/png,image/jpeg,image/svg+xml">
                            <?php if (!empty($settings['site_logo'])): ?>
                                <div class="image-preview">
                                    <img src="<?php echo $settings['site_logo']; ?>" alt="Current Logo">
                                    <small>Current logo</small>
                                </div>
                            <?php endif; ?>
                        </div>
                        
                        <div class="form-group">
                            <label>Favicon</label>
                            <input type="file" name="site_favicon" accept="image/x-icon,image/png">
                            <?php if (!empty($settings['site_favicon'])): ?>
                                <div class="image-preview">
                                    <img src="<?php echo $settings['site_favicon']; ?>" alt="Current Favicon" style="width: 32px;">
                                    <small>Current favicon</small>
                                </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
                
                <!-- Hero Section Tab -->
                <div class="tab-content" id="hero-tab">
                    <div class="form-section">
                        <h3>Hero Section</h3>
                        <div class="form-group">
                            <label>Hero Title</label>
                            <input type="text" name="hero_title" value="<?php echo htmlspecialchars($settings['hero_title'] ?? 'Transform Your PDF Documents with Ease'); ?>">
                        </div>
                        <div class="form-group">
                            <label>Hero Subtitle</label>
                            <textarea name="hero_subtitle" rows="3"><?php echo htmlspecialchars($settings['hero_subtitle'] ?? 'Powerful, fast, and secure PDF tools for all your document needs'); ?></textarea>
                        </div>
                        <div class="form-group">
                            <label>CTA Button Text</label>
                            <input type="text" name="hero_cta_text" value="<?php echo htmlspecialchars($settings['hero_cta_text'] ?? 'Get Started Free'); ?>">
                        </div>
                    </div>
                </div>
                
                <!-- AdSense & Ads Tab -->
                <div class="tab-content" id="ads-tab">
                    <div class="form-section">
                        <h3><i class="fas fa-ad"></i> AdSense Configuration</h3>
                        <div class="form-group">
                            <label>Header Ads Code (shows on all pages)</label>
                            <textarea name="header_ads_code" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($settings['header_ads_code'] ?? ''); ?></textarea>
                            <small>This will appear at the top of every page</small>
                        </div>
                        
                        <div class="form-group">
                            <label>Sidebar Ads Code</label>
                            <textarea name="sidebar_ads_code" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($settings['sidebar_ads_code'] ?? ''); ?></textarea>
                            <small>This will appear in the sidebar</small>
                        </div>
                        
                        <div class="form-group">
                            <label>Footer Ads Code</label>
                            <textarea name="footer_ads_code" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($settings['footer_ads_code'] ?? ''); ?></textarea>
                            <small>This will appear in the footer</small>
                        </div>
                        
                        <div class="form-group">
                            <label>Between Posts Ads (Blog)</label>
                            <textarea name="between_posts_ads" rows="4" placeholder="Paste your AdSense ad code here..."><?php echo htmlspecialchars($settings['between_posts_ads'] ?? ''); ?></textarea>
                            <small>This will appear between blog posts</small>
                        </div>
                        
                        <div class="alert" style="background: #fef3c7; color: #92400e;">
                            <i class="fas fa-info-circle"></i> 
                            <strong>AdSense Tips:</strong>
                            <ul style="margin-top: 10px; margin-left: 20px;">
                                <li>Use responsive ad units for better display</li>
                                <li>Don't place too many ads on one page</li>
                                <li>Follow Google AdSense policies</li>
                            </ul>
                        </div>
                    </div>
                </div>
                
                <!-- SEO & Analytics Tab -->
                <div class="tab-content" id="seo-tab">
                    <div class="form-section">
                        <h3>SEO Settings</h3>
                        <div class="form-group">
                            <label>Meta Keywords (comma separated)</label>
                            <input type="text" name="meta_keywords" value="<?php echo htmlspecialchars($settings['meta_keywords'] ?? 'pdf tools, pdf converter, merge pdf'); ?>">
                        </div>
                        <div class="form-group">
                            <label>Meta Author</label>
                            <input type="text" name="meta_author" value="<?php echo htmlspecialchars($settings['meta_author'] ?? 'PDF Tools Suite'); ?>">
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h3>Analytics & Tracking</h3>
                        <div class="form-group">
                            <label>Google Analytics Code</label>
                            <textarea name="google_analytics" rows="4" placeholder="Paste your Google Analytics tracking code here..."><?php echo htmlspecialchars($settings['google_analytics'] ?? ''); ?></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label>Facebook Pixel Code</label>
                            <textarea name="facebook_pixel" rows="4" placeholder="Paste your Facebook Pixel code here..."><?php echo htmlspecialchars($settings['facebook_pixel'] ?? ''); ?></textarea>
                        </div>
                    </div>
                </div>
                
                <!-- Tools Content Tab -->
                <div class="tab-content" id="tools-content-tab">
                    <div class="form-section">
                        <h3><i class="fas fa-edit"></i> Tool Page Content</h3>
                        <p>Edit the detailed content that appears below each tool form. This content helps users understand how to use each tool.</p>
                        <br>
                        <?php foreach ($tools as $tool): 
                            $tool_content = getSetting('tool_content_' . $tool['slug'], '');
                        ?>
                        <div class="form-group" style="border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                            <label style="font-size: 16px; font-weight: 600;">
                                <i class="<?php echo $tool['icon']; ?>" style="color: <?php echo $tool['icon_color'] ?? '#667eea'; ?>;"></i>
                                <?php echo $tool['name']; ?> - Detailed Content
                            </label>
                            <textarea name="tool_content_<?php echo $tool['slug']; ?>" rows="8" class="tool-content-textarea" placeholder="Write detailed content for this tool... Supports HTML."><?php echo htmlspecialchars($tool_content); ?></textarea>
                            <small><i class="fas fa-info-circle"></i> This content appears below the tool form. You can use HTML tags.</small>
                        </div>
                        <?php endforeach; ?>
                    </div>
                </div>
                
                <!-- Custom Code Tab -->
                <div class="tab-content" id="custom-tab">
                    <div class="form-section">
                        <h3>Custom CSS</h3>
                        <div class="form-group">
                            <textarea name="custom_css" rows="10" placeholder="/* Your custom CSS here */"><?php echo htmlspecialchars($settings['custom_css'] ?? ''); ?></textarea>
                            <small>This CSS will be added to all pages</small>
                        </div>
                    </div>
                    
                    <div class="form-section">
                        <h3>Custom JavaScript</h3>
                        <div class="form-group">
                            <textarea name="custom_js" rows="10" placeholder="// Your custom JavaScript here"><?php echo htmlspecialchars($settings['custom_js'] ?? ''); ?></textarea>
                            <small>This JavaScript will be added to all pages</small>
                        </div>
                    </div>
                </div>
                
                <div style="margin-top: 20px;">
                    <button type="submit" class="btn btn-primary">Save All Settings</button>
                </div>
            </form>
        </main>
    </div>
    
    <script>
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(tab + '-tab').classList.add('active');
            });
        });
    </script>
</body>
</html>