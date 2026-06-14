<?php
require_once __DIR__ . '/db.php';

// Sanitize input
function sanitize($input) {
    return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
}

// Get setting value
function getSetting($key, $default = '') {
    try {
        $stmt = db()->prepare("SELECT setting_value FROM settings WHERE setting_key = ?");
        $stmt->execute([$key]);
        $result = $stmt->fetch();
        return $result ? $result['setting_value'] : $default;
    } catch (Exception $e) {
        return $default;
    }
}

// Update setting
function updateSetting($key, $value, $type = 'text') {
    $stmt = db()->prepare("INSERT INTO settings (setting_key, setting_value, setting_type) 
                           VALUES (?, ?, ?) 
                           ON DUPLICATE KEY UPDATE setting_value = ?, setting_type = ?");
    return $stmt->execute([$key, $value, $type, $value, $type]);
}

// Get all active tools (UPDATED with order_by parameter)
function getTools($access_level = null, $limit = null, $order_by = 'tool_order') {
    $sql = "SELECT * FROM tools WHERE status = 'active'";
    $params = [];
    
    if ($access_level) {
        if ($access_level === 'free') {
            $sql .= " AND access_level = 'free'";
        } elseif ($access_level === 'starter') {
            $sql .= " AND access_level IN ('free', 'starter')";
        } elseif ($access_level === 'pro') {
            $sql .= " AND access_level IN ('free', 'starter', 'pro')";
        }
    }
    
    $sql .= " ORDER BY $order_by ASC, tool_order ASC, name ASC";
    
    if ($limit) {
        $sql .= " LIMIT ?";
        $params[] = $limit;
    }
    
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
}

// Get all active tools for frontend display (NEW)
function getActiveTools($limit = null, $order_by = 'tool_order') {
    $sql = "SELECT * FROM tools WHERE status = 'active' ORDER BY $order_by ASC, tool_order ASC, name ASC";
    if ($limit) {
        $sql .= " LIMIT " . intval($limit);
    }
    $stmt = db()->prepare($sql);
    $stmt->execute();
    return $stmt->fetchAll();
}

// Get featured tools (NEW)
function getFeaturedTools($limit = 6) {
    $stmt = db()->prepare("SELECT * FROM tools WHERE status = 'active' AND is_featured = 1 ORDER BY tool_order ASC LIMIT ?");
    $stmt->execute([$limit]);
    return $stmt->fetchAll();
}

// Update tool details (NEW)
function updateTool($id, $data) {
    $stmt = db()->prepare("UPDATE tools SET 
        name = ?, 
        slug = ?, 
        description = ?, 
        button_text = ?,
        icon = ?, 
        icon_color = ?,
        access_level = ?, 
        status = ?, 
        tool_order = ?,
        is_featured = ?
        WHERE id = ?");
    
    return $stmt->execute([
        $data['name'],
        $data['slug'],
        $data['description'],
        $data['button_text'],
        $data['icon'],
        $data['icon_color'],
        $data['access_level'],
        $data['status'],
        $data['tool_order'],
        $data['is_featured'],
        $id
    ]);
}

// Bulk update tool order (NEW)
function updateToolOrder($orders) {
    $success = true;
    foreach ($orders as $id => $order) {
        $stmt = db()->prepare("UPDATE tools SET tool_order = ? WHERE id = ?");
        if (!$stmt->execute([$order, $id])) {
            $success = false;
        }
    }
    return $success;
}

// Get tool by ID
function getTool($id) {
    $stmt = db()->prepare("SELECT * FROM tools WHERE id = ?");
    $stmt->execute([$id]);
    return $stmt->fetch();
}

// Get tool by slug
function getToolBySlug($slug) {
    $stmt = db()->prepare("SELECT * FROM tools WHERE slug = ?");
    $stmt->execute([$slug]);
    return $stmt->fetch();
}

// Check tool access
function checkToolAccess($tool_id, $user_id = null) {
    $stmt = db()->prepare("SELECT access_level FROM tools WHERE id = ?");
    $stmt->execute([$tool_id]);
    $tool = $stmt->fetch();
    
    if (!$tool) return false;
    if ($tool['access_level'] === 'free') return true;
    if (!$user_id) return false;
    
    $stmt = db()->prepare("SELECT p.slug FROM users u JOIN plans p ON u.plan_id = p.id WHERE u.id = ?");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();
    
    if (!$user) return false;
    
    if ($tool['access_level'] === 'starter') {
        return in_array($user['slug'], ['starter', 'pro']);
    } elseif ($tool['access_level'] === 'pro') {
        return $user['slug'] === 'pro';
    }
    
    return false;
}

// Check usage limit
function checkUsageLimit($user_id = null) {
    if (!$user_id) {
        return 5;
    }
    
    $stmt = db()->prepare("SELECT p.daily_limit, u.plan_id FROM users u JOIN plans p ON u.plan_id = p.id WHERE u.id = ?");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();
    
    if (!$user || $user['daily_limit'] === null) {
        return PHP_INT_MAX;
    }
    
    $stmt = db()->prepare("SELECT COUNT(*) as count FROM usage_logs 
                           WHERE user_id = ? AND DATE(used_at) = CURDATE()");
    $stmt->execute([$user_id]);
    $usage = $stmt->fetch();
    
    return max(0, $user['daily_limit'] - $usage['count']);
}

// Log tool usage
function logUsage($tool_id, $user_id = null, $ip = null) {
    $stmt = db()->prepare("INSERT INTO usage_logs (user_id, tool_id, ip_address, session_id) 
                           VALUES (?, ?, ?, ?)");
    $session_id = session_id();
    $stmt->execute([$user_id, $tool_id, $ip, $session_id]);
    
    $stmt = db()->prepare("UPDATE tools SET usage_count = usage_count + 1 WHERE id = ?");
    $stmt->execute([$tool_id]);
}

// Get user by ID
function getUserById($id) {
    $stmt = db()->prepare("SELECT u.*, p.name as plan_name, p.slug as plan_slug, p.daily_limit 
                           FROM users u 
                           LEFT JOIN plans p ON u.plan_id = p.id 
                           WHERE u.id = ?");
    $stmt->execute([$id]);
    return $stmt->fetch();
}

// Get user by email
function getUserByEmail($email) {
    $stmt = db()->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    return $stmt->fetch();
}

// Get blog posts
function getBlogPosts($limit = null, $offset = 0) {
    $sql = "SELECT * FROM blog_posts WHERE status = 'published' ORDER BY created_at DESC";
    if ($limit) {
        $sql .= " LIMIT " . intval($offset) . ", " . intval($limit);
    }
    $stmt = db()->prepare($sql);
    $stmt->execute();
    return $stmt->fetchAll();
}

// Get single blog post
function getBlogPost($slug) {
    $stmt = db()->prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'");
    $stmt->execute([$slug]);
    $post = $stmt->fetch();
    
    if ($post) {
        $stmt = db()->prepare("UPDATE blog_posts SET views = views + 1 WHERE id = ?");
        $stmt->execute([$post['id']]);
    }
    
    return $post;
}

// Get FAQs
function getFaqs() {
    $stmt = db()->prepare("SELECT * FROM faqs WHERE status = 'active' ORDER BY `order` ASC");
    $stmt->execute();
    return $stmt->fetchAll();
}

// Get page by slug
function getPage($slug) {
    $stmt = db()->prepare("SELECT * FROM pages WHERE slug = ? AND status = 'active'");
    $stmt->execute([$slug]);
    return $stmt->fetch();
}

// Generate CSRF token
function generateCSRFToken() {
    if (!isset($_SESSION[CSRF_TOKEN_NAME])) {
        $_SESSION[CSRF_TOKEN_NAME] = bin2hex(random_bytes(32));
    }
    return $_SESSION[CSRF_TOKEN_NAME];
}

// Verify CSRF token
function verifyCSRFToken($token) {
    if (!isset($_SESSION[CSRF_TOKEN_NAME])) {
        return false;
    }
    return hash_equals($_SESSION[CSRF_TOKEN_NAME], $token);
}

// Create slug
function createSlug($string) {
    $string = strtolower($string);
    $string = preg_replace('/[^a-z0-9-]/', '-', $string);
    $string = preg_replace('/-+/', '-', $string);
    return trim($string, '-');
}

// Upload file
function uploadFile($file, $target_dir, $allowed_types = ['jpg', 'jpeg', 'png', 'gif', 'webp']) {
    if (!is_dir($target_dir)) {
        mkdir($target_dir, 0755, true);
    }
    
    $filename = time() . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '', basename($file['name']));
    $target_file = $target_dir . $filename;
    $file_type = strtolower(pathinfo($target_file, PATHINFO_EXTENSION));
    
    if (!in_array($file_type, $allowed_types)) {
        return false;
    }
    
    if ($file['size'] > 5242880) { // 5MB
        return false;
    }
    
    if (move_uploaded_file($file['tmp_name'], $target_file)) {
        return $filename;
    }
    
    return false;
}

// Scan tools directory (UPDATED with new columns)
function scanToolsDirectory() {
    $tools_dir = TOOLS_DIR;
    if (!is_dir($tools_dir)) {
        mkdir($tools_dir, 0755, true);
    }
    
    $files = glob($tools_dir . "*.php");
    $existing_tools = [];
    
    $stmt = db()->prepare("SELECT file_path FROM tools");
    $stmt->execute();
    $existing = $stmt->fetchAll();
    
    foreach ($existing as $tool) {
        $existing_tools[] = $tool['file_path'];
    }
    
    foreach ($files as $file) {
        $relative_path = basename($file);
        
        if (!in_array($relative_path, $existing_tools)) {
            $filename = pathinfo($relative_path, PATHINFO_FILENAME);
            $name = ucwords(str_replace(['-', '_'], ' ', $filename));
            $slug = createSlug($name);
            
            $stmt = db()->prepare("INSERT INTO tools (name, slug, file_path, description, icon, icon_color, button_text, tool_order) 
                                   VALUES (?, ?, ?, ?, ?, '#667eea', 'Use Tool', 0)");
            $stmt->execute([$name, $slug, $relative_path, "Convert $name instantly", 'fas fa-file-pdf']);
        }
    }
}

// Send email
function sendEmail($to, $subject, $body) {
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: " . SMTP_FROM . "\r\n";
    
    return mail($to, $subject, $body, $headers);
}

// Get user usage stats
function getUserUsageStats($user_id) {
    $stats = [];
    
    // Today's usage
    $stmt = db()->prepare("SELECT COUNT(*) as today FROM usage_logs 
                           WHERE user_id = ? AND DATE(used_at) = CURDATE()");
    $stmt->execute([$user_id]);
    $stats['today'] = $stmt->fetch()['today'];
    
    // This month's usage
    $stmt = db()->prepare("SELECT COUNT(*) as month FROM usage_logs 
                           WHERE user_id = ? AND MONTH(used_at) = MONTH(CURRENT_DATE()) 
                           AND YEAR(used_at) = YEAR(CURRENT_DATE())");
    $stmt->execute([$user_id]);
    $stats['month'] = $stmt->fetch()['month'];
    
    // Total usage
    $stmt = db()->prepare("SELECT COUNT(*) as total FROM usage_logs WHERE user_id = ?");
    $stmt->execute([$user_id]);
    $stats['total'] = $stmt->fetch()['total'];
    
    // Most used tool
    $stmt = db()->prepare("SELECT t.name, COUNT(*) as count 
                           FROM usage_logs ul 
                           JOIN tools t ON ul.tool_id = t.id 
                           WHERE ul.user_id = ? 
                           GROUP BY ul.tool_id 
                           ORDER BY count DESC 
                           LIMIT 1");
    $stmt->execute([$user_id]);
    $stats['most_used'] = $stmt->fetch();
    
    return $stats;
}

// Get popular tools (UPDATED with order_by)
function getPopularTools($limit = 5) {
    $stmt = db()->prepare("SELECT * FROM tools WHERE status = 'active' 
                           ORDER BY usage_count DESC LIMIT ?");
    $stmt->execute([$limit]);
    return $stmt->fetchAll();
}

// Generate sitemap
function generateSitemap() {
    $urls = [];
    $urls[] = SITE_URL;
    $urls[] = SITE_URL . 'blog.php';
    $urls[] = SITE_URL . 'tools.php';
    
    // Get all blog posts
    $posts = getBlogPosts();
    foreach ($posts as $post) {
        $urls[] = SITE_URL . 'blog/' . $post['slug'] . '.php';
    }
    
    // Get all tools
    $tools = getTools();
    foreach ($tools as $tool) {
        $urls[] = SITE_URL . 'tools/' . $tool['file_path'];
    }
    
    // Get all pages
    $stmt = db()->prepare("SELECT slug FROM pages WHERE status = 'active'");
    $stmt->execute();
    $pages = $stmt->fetchAll();
    foreach ($pages as $page) {
        $urls[] = SITE_URL . $page['slug'] . '.php';
    }
    
    $sitemap = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    $sitemap .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    
    foreach ($urls as $url) {
        $sitemap .= '  <url>' . "\n";
        $sitemap .= '    <loc>' . htmlspecialchars($url) . '</loc>' . "\n";
        $sitemap .= '    <lastmod>' . date('Y-m-d') . '</lastmod>' . "\n";
        $sitemap .= '    <changefreq>weekly</changefreq>' . "\n";
        $sitemap .= '    <priority>0.8</priority>' . "\n";
        $sitemap .= '  </url>' . "\n";
    }
    
    $sitemap .= '</urlset>';
    
    file_put_contents(dirname(__DIR__) . '/sitemap.xml', $sitemap);
    return true;
}

// Create directory if not exists
function createDirectory($path) {
    if (!is_dir($path)) {
        return mkdir($path, 0755, true);
    }
    return true;
}
?>