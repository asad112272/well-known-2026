<?php
// SUPER SIMPLE INSTALLER - Just update database credentials
echo "<h2>PDF Tools Suite - Quick Install</h2>";

// Step 1: Check if config exists
if (file_exists('includes/config.php')) {
    echo "✅ Config file exists<br>";
} else {
    // Create config from user input
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $host = $_POST['db_host'];
        $name = $_POST['db_name'];
        $user = $_POST['db_user'];
        $pass = $_POST['db_pass'];
        $site_url = rtrim($_POST['site_url'], '/');
        
        $config = "<?php\n";
        $config .= "define('DB_HOST', '$host');\n";
        $config .= "define('DB_NAME', '$name');\n";
        $config .= "define('DB_USER', '$user');\n";
        $config .= "define('DB_PASS', '$pass');\n";
        $config .= "define('SITE_URL', '$site_url/');\n";
        $config .= "define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/');\n";
        $config .= "define('ASSETS_URL', SITE_URL . 'assets/');\n";
        $config .= "define('SMTP_FROM', 'noreply@" . parse_url($site_url, PHP_URL_HOST) . "');\n";
        $config .= "error_reporting(0);\n";
        $config .= "ini_set('display_errors', 0);\n";
        $config .= "?>";
        
        file_put_contents('includes/config.php', $config);
        echo "✅ Config file created!<br>";
        echo "<a href='index.php'>Go to Website</a> | <a href='admin/'>Go to Admin</a>";
        exit;
    }
    ?>
    <form method="POST">
        <h3>Database Configuration</h3>
        <input type="text" name="db_host" placeholder="Database Host" value="localhost" required><br><br>
        <input type="text" name="db_name" placeholder="Database Name" required><br><br>
        <input type="text" name="db_user" placeholder="Database Username" required><br><br>
        <input type="password" name="db_pass" placeholder="Database Password"><br><br>
        <input type="url" name="site_url" placeholder="Website URL (https://yourdomain.com)" required><br><br>
        <button type="submit">Install</button>
    </form>
    <?php
}
?>