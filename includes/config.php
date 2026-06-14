<?php
session_start();
require_once __DIR__ . '/license.php';

// Check license
if (!isLicenseValid()) {
    showLicenseForm();
    exit;
}

// AUTO-DETECT DOMAIN
$protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://';
$current_domain = $protocol . $_SERVER['HTTP_HOST'];

// ============================================
// DATABASE CONFIGURATION - YOUR REAL CREDENTIALS
// ============================================
define('DB_HOST', 'localhost');
define('DB_NAME', 'pdfoffic_pdf');     // ← Your actual database name
define('DB_USER', 'pdfoffic_pdf');     // ← Your actual database user
define('DB_PASS', 'Zaid2200?');          // ← Your actual database password
define('DB_PORT', 3306);

// ============================================
// SITE CONFIGURATION - AUTO DETECTED
// ============================================
define('SITE_URL', rtrim($current_domain, '/') . '/');
define('SITE_NAME', 'PDF Tools Suite');

// Upload Configuration
define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/');
define('TOOLS_DIR', dirname(__DIR__) . '/public/tools/');
define('ASSETS_URL', SITE_URL . 'assets/');
define('ADMIN_URL', SITE_URL . 'admin/');

// Security
define('SECURE_KEY', 'fa8863a9de157716d93f048d19d891d9628b941352cf390cc897fc92902f4aa2');
define('CSRF_TOKEN_NAME', 'csrf_token');
define('SESSION_LIFETIME', 7200);

// Email Configuration
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USER', '');
define('SMTP_PASS', '');
define('SMTP_FROM', 'noreply@' . $_SERVER['HTTP_HOST']);

// Environment
define('ENVIRONMENT', 'production');
error_reporting(0);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', dirname(__DIR__) . '/error.log');

// Timezone
date_default_timezone_set('UTC');
?>