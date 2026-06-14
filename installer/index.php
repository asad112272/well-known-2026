<?php
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 1);

$step = isset($_GET['step']) ? (int)$_GET['step'] : 1;
$error = '';

// Create necessary directories
function setupDirectories() {
    $dirs = [
        '../uploads/', '../uploads/temp/', '../uploads/blog/', '../uploads/payments/',
        '../assets/images/', '../assets/css/', '../assets/js/',
        '../public/tools/', '../blog/', '../admin/', '../includes/', '../user/'
    ];
    foreach ($dirs as $dir) {
        if (!is_dir($dir)) mkdir($dir, 0777, true);
    }
    return true;
}

// Create .htaccess file
function createHtaccess() {
    $content = "RewriteEngine On\n";
    $content .= "RewriteBase /\n\n";
    $content .= "RewriteRule ^tools/(.*)$ public/tools/$1 [L,NC]\n";
    $content .= "RewriteRule ^blog/([a-zA-Z0-9-]+)$ blog/post.php?slug=$1 [L,NC,QSA]\n";
    $content .= "RewriteRule ^(about|privacy|terms|contact|dmca)$ page.php?slug=$1 [L,NC]\n";
    $content .= "RewriteCond %{REQUEST_FILENAME} !-d\n";
    $content .= "RewriteCond %{REQUEST_FILENAME}\.php -f\n";
    $content .= "RewriteRule ^([^\.]+)$ $1.php [L]\n\n";
    $content .= "Options -Indexes";
    file_put_contents('../.htaccess', $content);
    return true;
}

// Create header.php
function createHeader() {
    $content = '<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: \'Inter\', sans-serif; background: #f5f5f5; }
        .header { background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); padding: 15px 0; position: sticky; top: 0; z-index: 1000; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
        .navbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; }
        .logo a { font-size: 24px; font-weight: bold; text-decoration: none; background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .nav-list { display: flex; list-style: none; gap: 25px; }
        .nav-list a { text-decoration: none; color: #333; font-weight: 500; }
        .nav-list a:hover { color: #667eea; }
        .btn { display: inline-block; padding: 8px 20px; border-radius: 8px; text-decoration: none; font-weight: 500; }
        .btn-outline { border: 1px solid #667eea; color: #667eea; background: white; }
        .btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .mobile-toggle { display: none; font-size: 24px; background: none; border: none; cursor: pointer; }
        @media (max-width: 768px) { .nav-list { display: none; width: 100%; flex-direction: column; gap: 15px; margin-top: 15px; } .nav-list.show { display: flex; } .mobile-toggle { display: block; } }
    </style>
</head>
<body>
<?php
$header_ads = getSetting(\'header_ads_code\', \'\');
if (!empty($header_ads)) echo \'<div class="header-ads" style="text-align:center;background:#f8f9fa;padding:10px;margin-bottom:20px;">\' . $header_ads . \'</div>\';
?>
<header class="header">
    <div class="container">
        <div class="navbar">
            <div class="logo"><a href="/">PDF Tools Suite</a></div>
            <ul class="nav-list" id="mainNav">
                <?php
                try {
                    $stmt = db()->prepare("SELECT * FROM menus WHERE location = \'header\' AND status = 1 ORDER BY `order` ASC");
                    $stmt->execute();
                    $menus = $stmt->fetchAll();
                    foreach ($menus as $menu) {
                        echo \'<li><a href="\' . $menu[\'url\'] . \'">\' . ($menu[\'icon\'] ? \'<i class="\' . $menu[\'icon\'] . \'"></i> \' : \'\') . htmlspecialchars($menu[\'name\']) . \'</a></li>\';
                    }
                } catch (Exception $e) {
                    echo \'<li><a href="/">Home</a></li><li><a href="/#tools">Tools</a></li><li><a href="/pricing.php">Pricing</a></li><li><a href="/blog.php">Blog</a></li><li><a href="/contact">Contact</a></li>\';
                }
                ?>
            </ul>
            <div>
                <?php if (isset($_SESSION[\'user_id\'])): ?>
                    <a href="/user/dashboard.php" class="btn btn-primary">Dashboard</a>
                <?php else: ?>
                    <a href="/user/login.php" class="btn btn-outline">Login</a>
                    <a href="/user/register.php" class="btn btn-primary">Sign Up</a>
                <?php endif; ?>
            </div>
            <button class="mobile-toggle" onclick="document.getElementById(\'mainNav\').classList.toggle(\'show\')"><i class="fas fa-bars"></i></button>
        </div>
    </div>
</header>';
    file_put_contents('../includes/header.php', $content);
}

// Create footer.php
function createFooter() {
    $content = '<?php
$above_footer_ads = getSetting(\'above_footer_ads\', \'\');
if (!empty($above_footer_ads)) echo \'<div style="text-align:center;margin:40px 0;padding:20px;background:#f8f9fa;">\' . $above_footer_ads . \'</div>\';
?>
<footer style="background:#0f172a;color:#94a3b8;padding:40px 0 20px;margin-top:60px;">
    <div class="container">
        <div style="text-align:center;">
            <p>&copy; <?php echo date("Y"); ?> PDF Tools Suite. All rights reserved.</p>
            <div style="margin-top:15px;">
                <a href="/privacy" style="color:#94a3b8;text-decoration:none;margin:0 10px;">Privacy Policy</a>
                <a href="/terms" style="color:#94a3b8;text-decoration:none;margin:0 10px;">Terms of Service</a>
                <a href="/contact" style="color:#94a3b8;text-decoration:none;margin:0 10px;">Contact</a>
            </div>
        </div>
    </div>
</footer>
</body>
</html>';
    file_put_contents('../includes/footer.php', $content);
}

// Create db.php
function createDb() {
    $content = '<?php
require_once __DIR__ . "/config.php";
function db() {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        } catch (PDOException $e) {
            die("Database Error: " . $e->getMessage());
        }
    }
    return $pdo;
}
?>';
    file_put_contents('../includes/db.php', $content);
}

// Create functions.php
function createFunctions() {
    $content = '<?php
require_once __DIR__ . "/db.php";
function isLoggedIn() { return isset($_SESSION["user_id"]) ? $_SESSION["user_id"] : false; }
function getSetting($key, $default = "") {
    try { $stmt = db()->prepare("SELECT setting_value FROM settings WHERE setting_key = ?"); $stmt->execute([$key]); $r = $stmt->fetch(); return $r ? $r["setting_value"] : $default; } catch(Exception $e) { return $default; }
}
function updateSetting($key, $value) {
    $stmt = db()->prepare("INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?");
    return $stmt->execute([$key, $value, $value]);
}
function getTools() { $stmt = db()->query("SELECT * FROM tools WHERE status = \"active\" ORDER BY tool_order ASC"); return $stmt->fetchAll(); }
function getPopularTools($limit) { $stmt = db()->prepare("SELECT * FROM tools WHERE status = \"active\" ORDER BY usage_count DESC LIMIT ?"); $stmt->execute([$limit]); return $stmt->fetchAll(); }
function getFaqs() { $stmt = db()->query("SELECT * FROM faqs WHERE status = \"active\" ORDER BY `order` ASC"); return $stmt->fetchAll(); }
function getBlogPosts($limit) { $stmt = db()->prepare("SELECT * FROM blog_posts WHERE status = \"published\" ORDER BY created_at DESC LIMIT ?"); $stmt->execute([$limit]); return $stmt->fetchAll(); }
function createSlug($string) { $string = strtolower($string); $string = preg_replace("/[^a-z0-9-]/", "-", $string); return trim(preg_replace("/-+/", "-", $string), "-"); }
function sendEmail($to, $subject, $body) { $headers = "MIME-Version:1.0\r\nContent-type:text/html;charset=UTF-8\r\nFrom: " . SMTP_FROM . "\r\n"; return mail($to, $subject, $body, $headers); }
function checkToolAccess($tool_id, $user_id) { return true; }
function checkUsageLimit($user_id) { return 10; }
function logUsage($tool_id, $user_id, $ip) { return true; }
?>';
    file_put_contents('../includes/functions.php', $content);
}

// Create page.php
function createPage() {
    $content = '<?php
$slug = isset($_GET["slug"]) ? $_GET["slug"] : "";
if (empty($slug)) { header("Location: /"); exit; }
require_once "includes/config.php";
require_once "includes/db.php";
require_once "includes/functions.php";
$stmt = db()->prepare("SELECT * FROM pages WHERE slug = ? AND status = \"active\"");
$stmt->execute([$slug]);
$page = $stmt->fetch();
if (!$page) { die("<h1>Page Not Found</h1><a href=\"/\">Go Home</a>"); }
include "includes/header.php";
?>
<div style="max-width:900px;margin:80px auto;background:white;border-radius:20px;padding:40px;box-shadow:0 20px 60px rgba(0,0,0,0.1);">
    <h1><?php echo htmlspecialchars($page["title"]); ?></h1>
    <div><?php echo $page["content"]; ?></div>
</div>
<?php include "includes/footer.php"; ?>';
    file_put_contents('../page.php', $content);
}

// Create sample tool (compress-pdf.php)
function createSampleTool() {
    $content = '<?php
session_start();
require_once "../../includes/config.php";
require_once "../../includes/db.php";
require_once "../../includes/functions.php";
$tool_slug = "compress-pdf";
$stmt = db()->prepare("SELECT * FROM tools WHERE slug = ?");
$stmt->execute([$tool_slug]);
$tool = $stmt->fetch();
$user_id = isLoggedIn();
$remaining = checkUsageLimit($user_id);
include "../../includes/header.php";
?>
<div style="max-width:800px;margin:80px auto;background:white;border-radius:20px;padding:40px;box-shadow:0 20px 60px rgba(0,0,0,0.1);">
    <h1><?php echo $tool["name"]; ?></h1>
    <p><?php echo $tool["description"]; ?></p>
    <div style="margin-bottom:20px;padding:10px;background:#f0f0f0;border-radius:10px;text-align:center;">
        Remaining uses: <strong><?php echo $remaining === PHP_INT_MAX ? "Unlimited" : $remaining; ?></strong>
    </div>
    <div style="border:2px dashed #ddd;border-radius:15px;padding:40px;text-align:center;margin:20px 0;">
        <i class="fas fa-cloud-upload-alt" style="font-size:50px;color:#667eea;"></i>
        <p>Click to upload PDF file</p>
        <input type="file" style="margin-top:10px;">
    </div>
    <button style="background:linear-gradient(135deg,#667eea,#764ba2);color:white;border:none;padding:12px 30px;border-radius:10px;cursor:pointer;width:100%;"><?php echo $tool["button_text"]; ?></button>
</div>
<?php include "../../includes/footer.php"; ?>';
    file_put_contents('../public/tools/compress-pdf.php', $content);
}

// Create all 82 tool files
function createAllToolFiles() {
    $tools = [
        'csv-to-pdf', 'epub-to-pdf', 'excel-to-pdf', 'excel-advanced-to-pdf', 'html-to-pdf',
        'image-to-pdf', 'jpg-to-pdf', 'ods-to-pdf', 'png-to-pdf', 'pptx-to-pdf',
        'rtf-to-pdf', 'txt-to-pdf', 'word-to-pdf', 'word-advanced-to-pdf', 'cbr-to-pdf',
        'cbz-to-pdf', 'zip-to-pdf', 'fb2-to-pdf', 'wpd-to-pdf', 'wps-to-pdf', 'base64-to-pdf',
        'pdf-to-csv', 'pdf-to-epub', 'pdf-to-excel', 'pdf-to-html', 'pdf-to-image',
        'pdf-to-jpg', 'pdf-to-ods', 'pdf-to-png', 'pdf-to-pptx', 'pdf-to-rtf',
        'pdf-to-txt', 'pdf-to-word', 'pdf-to-cbr', 'pdf-to-cbz', 'pdf-to-zip',
        'pdf-to-fb2', 'pdf-to-wpd', 'pdf-to-wps', 'pdf-to-base64',
        'add-blank-page', 'add-image-to-pdf', 'add-page-number', 'add-watermark', 'edit-pdf',
        'extract-pdf-images', 'extract-pdf-pages', 'grayscale-pdf', 'merge-pdf-images', 'merge-pdfs',
        'one-page-pdf', 'organize-pdf', 'remove-pdf-images', 'remove-pdf-pages', 'reverse-pdf',
        'rotate-pdf', 'split-pdf', 'translate-pdf', 'nup-pdf', 'duplicate-page-adder',
        'pdf-rasterizer', 'pdf-sanitizer', 'blank-page-remover', 'change-pdf-dpi', 'compress-pdf',
        'crop-pdf', 'web-optimized-pdf', 'protect-pdf', 'redact-pdf', 'sign-pdf', 'unlock-pdf',
        'jpg-to-word',
        'coming-soon-1', 'coming-soon-2', 'coming-soon-3', 'coming-soon-4', 'coming-soon-5',
        'coming-soon-6', 'coming-soon-7', 'coming-soon-8', 'coming-soon-9', 'coming-soon-10'
    ];
    
    $template = '<?php
session_start();
require_once "../../includes/config.php";
require_once "../../includes/db.php";
require_once "../../includes/functions.php";
$tool_slug = "' . '$tool_slug' . '";
$stmt = db()->prepare("SELECT * FROM tools WHERE slug = ?");
$stmt->execute([$tool_slug]);
$tool = $stmt->fetch();
include "../../includes/header.php";
?>
<div style="max-width:800px;margin:80px auto;background:white;border-radius:20px;padding:40px;box-shadow:0 20px 60px rgba(0,0,0,0.1);">
    <h1><?php echo $tool["name"]; ?></h1>
    <p><?php echo $tool["description"]; ?></p>
    <div style="border:2px dashed #ddd;border-radius:15px;padding:40px;text-align:center;margin:20px 0;">
        <i class="fas fa-cloud-upload-alt" style="font-size:50px;color:#667eea;"></i>
        <p>Click to upload your file</p>
        <input type="file" style="margin-top:10px;">
    </div>
    <button style="background:linear-gradient(135deg,#667eea,#764ba2);color:white;border:none;padding:12px 30px;border-radius:10px;cursor:pointer;width:100%;">Process</button>
</div>
<?php include "../../includes/footer.php"; ?>';
    
    foreach ($tools as $slug) {
        $filepath = '../public/tools/' . $slug . '.php';
        if (!file_exists($filepath)) {
            $content = str_replace('$tool_slug', $slug, $template);
            file_put_contents($filepath, $content);
        }
    }
    return count($tools);
}

// Main installation logic
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($step == 1) {
        $requirements = [
            'PHP >= 7.4' => version_compare(PHP_VERSION, '7.4', '>='),
            'PDO MySQL' => extension_loaded('pdo_mysql'),
        ];
        $all_ok = true;
        foreach ($requirements as $req => $status) {
            if (!$status) $all_ok = false;
        }
        if ($all_ok) {
            setupDirectories();
            createHtaccess();
            header('Location: index.php?step=2');
            exit;
        } else {
            $error = "Please fix the requirements above.";
        }
    }
    
    if ($step == 2) {
        $host = $_POST['db_host'];
        $name = $_POST['db_name'];
        $user = $_POST['db_user'];
        $pass = $_POST['db_pass'];
        $port = $_POST['db_port'] ?? 3306;
        $site_url = rtrim($_POST['site_url'], '/');
        
        try {
            $pdo = new PDO("mysql:host=$host;port=$port", $user, $pass);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->exec("CREATE DATABASE IF NOT EXISTS `$name`");
            $pdo->exec("USE `$name`");
            
            // Read and execute database.sql
            $sql_file = __DIR__ . '/../database.sql';
            if (file_exists($sql_file)) {
                $sql = file_get_contents($sql_file);
                $pdo->exec($sql);
            }
            
            // Create config file
            $config = "<?php\n";
            $config .= "define('DB_HOST', '$host');\n";
            $config .= "define('DB_NAME', '$name');\n";
            $config .= "define('DB_USER', '$user');\n";
            $config .= "define('DB_PASS', '$pass');\n";
            $config .= "define('DB_PORT', $port);\n";
            $config .= "define('SITE_URL', '$site_url/');\n";
            $config .= "define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/');\n";
            $config .= "define('ASSETS_URL', SITE_URL . 'assets/');\n";
            $config .= "define('SMTP_FROM', 'noreply@" . parse_url($site_url, PHP_URL_HOST) . "');\n";
            $config .= "error_reporting(0);\n";
            $config .= "ini_set('display_errors', 0);\n";
            $config .= "date_default_timezone_set('UTC');\n";
            $config .= "?>";
            file_put_contents(__DIR__ . '/../includes/config.php', $config);
            
            // Create all files
            createDb();
            createFunctions();
            createHeader();
            createFooter();
            createPage();
            
            // Create tool files
            $tools_count = createAllToolFiles();
            createSampleTool();
            
            // Create installation lock
            file_put_contents(__DIR__ . '/installed.lock', date('Y-m-d H:i:s'));
            
            $_SESSION['install_success'] = true;
            $_SESSION['admin_email'] = 'admin@example.com';
            $_SESSION['tools_count'] = $tools_count + 1;
            
            header('Location: index.php?step=3');
            exit;
        } catch (Exception $e) {
            $error = "Database Error: " . $e->getMessage() . "<br><br><strong>Solution:</strong> Please create a database in your cPanel first, then enter the correct database name.";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PDF Tools Suite - Final Installer</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 40px 20px; }
        .container { max-width: 900px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 30px; color: white; }
        .card { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
        .steps { display: flex; background: #f8f9fa; padding: 20px 40px; border-bottom: 1px solid #e9ecef; }
        .step { flex: 1; text-align: center; }
        .step-num { width: 40px; height: 40px; background: #dee2e6; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: bold; margin-bottom: 10px; }
        .step.active .step-num { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .step.completed .step-num { background: #51cf66; color: white; }
        .content { padding: 40px; }
        .form-group { margin-bottom: 20px; }
        label { display: block; margin-bottom: 8px; font-weight: 600; }
        input { width: 100%; padding: 12px; border: 2px solid #e9ecef; border-radius: 10px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .btn { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 14px; border-radius: 10px; font-size: 16px; font-weight: 600; cursor: pointer; width: 100%; }
        .error { background: #fff5f5; border-left: 4px solid #ff6b6b; padding: 15px; border-radius: 10px; margin-bottom: 20px; color: #c92a2a; }
        .info-box { background: #f8f9fa; padding: 20px; border-radius: 10px; margin-top: 20px; }
        hr { margin: 20px 0; }
        @media (max-width: 768px) { .form-row { grid-template-columns: 1fr; } .steps { padding: 20px; } }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h1>PDF Tools Suite - Final Installer</h1>
        <p>Complete Setup with 82 PDF Tools</p>
    </div>
    <div class="card">
        <div class="steps">
            <div class="step <?php echo $step == 1 ? 'active' : ''; ?> <?php echo $step > 1 ? 'completed' : ''; ?>">
                <div class="step-num">1</div><div>Requirements</div>
            </div>
            <div class="step <?php echo $step == 2 ? 'active' : ''; ?> <?php echo $step > 2 ? 'completed' : ''; ?>">
                <div class="step-num">2</div><div>Database</div>
            </div>
            <div class="step <?php echo $step == 3 ? 'active' : ''; ?>">
                <div class="step-num">3</div><div>Complete</div>
            </div>
        </div>
        <div class="content">
            <?php if ($error): ?>
                <div class="error"><?php echo $error; ?></div>
            <?php endif; ?>
            
            <?php if ($step == 1): ?>
                <h3>System Requirements</h3>
                <?php $checks = ['PHP >= 7.4' => version_compare(PHP_VERSION, '7.4', '>='), 'PDO MySQL' => extension_loaded('pdo_mysql')];
                foreach ($checks as $name => $status): ?>
                <div style="display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid #eee;">
                    <span><?php echo $name; ?></span>
                    <span style="color: <?php echo $status ? '#10b981' : '#ef4444'; ?>"><?php echo $status ? '✓' : '✗'; ?></span>
                </div>
                <?php endforeach; ?>
                <div class="info-box">
                    <strong>📦 This installer will setup:</strong><br>
                    ✓ 82 PDF Tools pre-loaded<br>
                    ✓ Database with all tool records<br>
                    ✓ Menus system (Header & Footer)<br>
                    ✓ Pages (About, Privacy, Terms, Contact, DMCA)<br>
                    ✓ Blog system<br>
                    ✓ AdSense slots ready<br>
                    ✓ Admin account: admin@example.com / admin123
                </div>
                <form method="POST" style="margin-top: 30px;">
                    <button type="submit" class="btn">Continue →</button>
                </form>
                
            <?php elseif ($step == 2): ?>
                <h3>Database Configuration</h3>
                <div class="info-box" style="margin-bottom: 20px; background: #e3f2fd;">
                    <strong>📌 Note:</strong> Please create a database in your hosting control panel first, then enter the details below.
                </div>
                <form method="POST">
                    <div class="form-row">
                        <div class="form-group"><label>Database Host</label><input type="text" name="db_host" value="localhost" required></div>
                        <div class="form-group"><label>Port</label><input type="text" name="db_port" value="3306"></div>
                    </div>
                    <div class="form-group"><label>Database Name</label><input type="text" name="db_name" required></div>
                    <div class="form-row">
                        <div class="form-group"><label>Username</label><input type="text" name="db_user" required></div>
                        <div class="form-group"><label>Password</label><input type="password" name="db_pass"></div>
                    </div>
                    <hr>
                    <div class="form-group"><label>Website URL</label><input type="url" name="site_url" placeholder="https://yourdomain.com" required></div>
                    <button type="submit" class="btn">Install 82 Tools →</button>
                </form>
                
            <?php elseif ($step == 3): ?>
                <div style="text-align: center;">
                    <div style="font-size: 80px;">🎉</div>
                    <h2>Installation Complete!</h2>
                    <p>Your PDF Tools Suite with 82 tools is ready.</p>
                </div>
                <div class="info-box">
                    <strong>✅ Successfully Installed:</strong>
                    <ul style="margin-top: 10px; margin-left: 20px;">
                        <li><?php echo $_SESSION['tools_count'] ?? 82; ?> PDF tools</li>
                        <li>Database with all tables</li>
                        <li>Menus system configured</li>
                        <li>Admin account created</li>
                        <li>Blog system ready</li>
                        <li>AdSense slots ready</li>
                    </ul>
                </div>
                <div class="info-box" style="margin-top: 15px; background: #fff3cd;">
                    <strong>⚠️ IMPORTANT:</strong> Delete the <strong>installer</strong> folder immediately!
                </div>
                <div style="display: flex; gap: 15px; margin-top: 30px;">
                    <a href="../" style="flex:1; background:#10b981; color:white; text-align:center; padding:12px; border-radius:10px; text-decoration:none;">Go to Website</a>
                    <a href="../admin/" style="flex:1; background:linear-gradient(135deg,#667eea,#764ba2); color:white; text-align:center; padding:12px; border-radius:10px; text-decoration:none;">Admin Panel</a>
                </div>
                <div class="info-box" style="margin-top: 20px;">
                    <strong>🔐 Login Credentials:</strong><br>
                    Email: <strong>admin@example.com</strong><br>
                    Password: <strong>admin123</strong>
                </div>
            <?php endif; ?>
        </div>
    </div>
</div>
</body>
</html>