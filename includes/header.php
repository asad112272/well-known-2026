<?php
session_start();
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/functions.php';

// ============================================
// DYNAMIC SEO - Detects page and sets meta tags
// ============================================

$current_url = $_SERVER['REQUEST_URI'];
$page_title = getSetting('site_title', 'PDF Tools Suite');
$page_description = getSetting('site_description', 'Free online PDF tools to convert, compress, merge, split and edit PDF files.');
$page_keywords = getSetting('site_keywords', 'pdf tools, pdf converter, merge pdf, compress pdf');

// Detect if this is a tool page
if (strpos($current_url, '/public/tools/') !== false || strpos($current_url, '/tools/') !== false) {
    // Extract tool slug from URL
    $tool_slug = '';
    
    if (preg_match('/\/public\/tools\/([a-zA-Z0-9-]+)\.php/', $current_url, $matches)) {
        $tool_slug = $matches[1];
    } elseif (preg_match('/\/tools\/([a-zA-Z0-9-]+)\.php/', $current_url, $matches)) {
        $tool_slug = $matches[1];
    } elseif (preg_match('/\/([a-zA-Z0-9-]+)\.php/', $current_url, $matches)) {
        $tool_slug = $matches[1];
    }
    
    if ($tool_slug) {
        try {
            $stmt = db()->prepare("SELECT name, description, seo_title, seo_description FROM tools WHERE slug = ?");
            $stmt->execute([$tool_slug]);
            $tool = $stmt->fetch();
            
            if ($tool) {
                $page_title = !empty($tool['seo_title']) ? $tool['seo_title'] : $tool['name'] . ' - Online PDF Tools';
                $page_description = !empty($tool['seo_description']) ? $tool['seo_description'] : $tool['description'];
                $page_keywords = $tool['name'] . ', pdf tool, convert pdf';
            }
        } catch (Exception $e) {
            $filename = basename($current_url, '.php');
            $tool_name = ucwords(str_replace(['-', '_'], ' ', $filename));
            $page_title = $tool_name . ' - Online PDF Tools';
        }
    }
}

// Detect blog pages
if (strpos($current_url, '/blog/') !== false) {
    preg_match('/\/blog\/([a-zA-Z0-9-]+)/', $current_url, $matches);
    $post_slug = $matches[1] ?? '';
    if ($post_slug) {
        try {
            $stmt = db()->prepare("SELECT title, excerpt FROM blog_posts WHERE slug = ?");
            $stmt->execute([$post_slug]);
            $post = $stmt->fetch();
            if ($post) {
                $page_title = $post['title'] . ' - PDF Tools Suite Blog';
                $page_description = $post['excerpt'] ?: substr(strip_tags($post['content']), 0, 160);
            }
        } catch (Exception $e) {}
    }
}

// Detect other pages
if (strpos($current_url, '/about') !== false) {
    $page_title = 'About Us - PDF Tools Suite';
    $page_description = 'Learn about PDF Tools Suite, our mission, and our team.';
}
if (strpos($current_url, '/privacy') !== false) {
    $page_title = 'Privacy Policy - PDF Tools Suite';
    $page_description = 'Read our privacy policy to understand how we protect your data.';
}
if (strpos($current_url, '/terms') !== false) {
    $page_title = 'Terms of Service - PDF Tools Suite';
    $page_description = 'Read our terms of service before using our PDF tools.';
}
if (strpos($current_url, '/contact') !== false) {
    $page_title = 'Contact Us - PDF Tools Suite';
    $page_description = 'Get in touch with our support team for any questions or issues.';
}
if ($current_url == '/blog.php') {
    $page_title = 'Blog - PDF Tools Suite';
    $page_description = 'Latest tips, tutorials, and news about PDF management.';
}

// Get settings
$site_logo = getSetting('site_logo', '');
$site_favicon = getSetting('site_favicon', '');
$header_ads = getSetting('header_ads_code', '');
$custom_head = getSetting('custom_head_code', '');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($page_title); ?></title>
    <meta name="description" content="<?php echo htmlspecialchars($page_description); ?>">
    <meta name="keywords" content="<?php echo htmlspecialchars($page_keywords); ?>">
    <meta name="author" content="PDF Tools Suite">
    
    <meta property="og:title" content="<?php echo htmlspecialchars($page_title); ?>">
    <meta property="og:description" content="<?php echo htmlspecialchars($page_description); ?>">
    <meta property="og:type" content="website">
    <meta property="og:url" content="<?php echo SITE_URL . ltrim($current_url, '/'); ?>">
    
    <?php if ($site_favicon): ?>
        <link rel="icon" type="image/x-icon" href="<?php echo $site_favicon; ?>">
    <?php endif; ?>
    
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="<?php echo ASSETS_URL; ?>css/style.css">
    
    <?php echo $custom_head; ?>
</head>
<body>



<header class="header">
    <div class="container">
        <div class="navbar">
            <div class="logo">
                <a href="<?php echo SITE_URL; ?>">
                    <?php if ($site_logo): ?>
                        <img src="<?php echo $site_logo; ?>" alt="Logo">
                    <?php else: ?>
                        PDF Tools Suite
                    <?php endif; ?>
                </a>
            </div>
            
            <div class="nav-menu" id="mainNav">
                <ul class="nav-list">
                    <!-- Home -->
                    <li>
    <a href="<?php echo SITE_URL; ?>" style="background: #f0f0ff; color: #333; border-radius: 12px; padding: 10px 15px; transition: all 0.3s ease;">
        <i class="fas fa-home"></i>
    </a>
</li>
                    
                    <!-- Popular Tools -->
                    <li class="dropdown">
                        <a href="#" class="dropdown-link">Popular <i class="fas fa-chevron-down"></i></a>
                        <div class="dropdown-menu two-columns">
                            <a href="/tools/compress-pdf"><i class="fas fa-compress-alt"></i> Compress PDF</a>
                            <a href="/tools/merge-pdfs"><i class="fas fa-object-group"></i> Merge PDF</a>
                            <a href="/tools/split-pdf"><i class="fas fa-cut"></i> Split PDF</a>
                            <a href="/tools/rotate-pdf"><i class="fas fa-undo-alt"></i> Rotate PDF</a>
                            <a href="/tools/add-watermark"><i class="fas fa-stamp"></i> Add Watermark</a>
                            <a href="/tools/online-pdf-editor"><i class="fas fa-edit"></i> Edit PDF</a>
                            <a href="/tools/pdf-to-jpg"><i class="fas fa-file-pdf"></i> PDF to JPG</a>
                            <a href="/tools/jpg-to-pdf"><i class="fas fa-file-image"></i> JPG to PDF</a>
                            <a href="/tools/pdf-to-word"><i class="fas fa-file-word"></i> PDF to Word</a>
                            <a href="/tools/pdf-to-excel"><i class="fas fa-file-excel"></i> PDF to Excel</a>
                            <a href="/tools/excel-to-pdf"><i class="fas fa-file-excel"></i> Excel to PDF</a>
                            <a href="/tools/word-to-pdf"><i class="fas fa-file-word"></i> Word to PDF</a>
                           
                            
                        </div>
                    </li>
                    
                    <!-- Edit & Organize -->
                    <li class="dropdown">
                        <a href="#" class="dropdown-link">Edit <i class="fas fa-chevron-down"></i></a>
                        <div class="dropdown-menu two-columns">
                            <a href="/tools/merge-pdfs"><i class="fas fa-object-group"></i> Merge PDFs</a>
                            <a href="/tools/split-pdf"><i class="fas fa-cut"></i> Split PDF</a>
                            <a href="/tools/rotate-pdf"><i class="fas fa-undo-alt"></i> Rotate PDF</a>
                            <a href="/tools/add-page-number"><i class="fas fa-sort-numeric-down"></i> Add Page Numbers</a>
                            <a href="/tools/add-watermark"><i class="fas fa-stamp"></i> Add Watermark</a>
                            <a href="/tools/edit-pdf"><i class="fas fa-edit"></i> Edit PDF</a>
                            <a href="/tools/extract-pdf-pages"><i class="fas fa-file-export"></i> Extract Pages</a>
                            <a href="/tools/reverse-pdf"><i class="fas fa-arrow-down"></i> Reverse Pages</a>
                            
                            <a href="/tools/add-blank-page"><i class="fas fa-plus"></i> Add Blank Page</a>
                            <a href="/tools/add-image-to-pdf"><i class="fas fa-image"></i> Add Image to PDF</a>
                            <a href="/tools/extract-pdf-images"><i class="fas fa-file-export"></i> Extract PDF Pages</a>
                            <a href="/tools/one-page-pdf"><i class="fas fa-file"></i> One Page PDF</a>
                            <a href="/tools/translate-pdf"><i class="fas fa-language"></i> Translate PDF</a>
                            <a href="/tools/nup-pdf"><i class="fas fa-th"></i> N-up PDF</a>
                            <a href="/tools/pdf-rasterizer"><i class="fas fa-ruler"></i> PDF Rasterizer</a>
                            <a href="/tools/pdf-sanitizer"><i class="fas fa-broom"></i> PDF Sanitizer</a>
                            <a href="/tools/duplicate-page-adder"><i class="fas fa-copy"></i> Duplicate Pages</a>
                            <a href="/tools/remove-pdf-images"><i class="fas fa-trash-alt"></i> Remove PDF Images</a>
                        </div>
                    </li>
                    
                    <!-- Convert to PDF -->
                    <li class="dropdown">
                        <a href="#" class="dropdown-link">to PDF <i class="fas fa-chevron-down"></i></a>
                        <div class="dropdown-menu two-columns">
                             <a href="/tools/word-advanced-to-pdf"><i class="fas fa-file-word"></i> Word to PDF Pro</a>
                            <a href="/tools/excel-advanced-to-pdf"><i class="fas fa-file-excel"></i> Excel to PDF Pro</a>
                            <a href="/tools/word-to-pdf"><i class="fas fa-file-word"></i> Word to PDF</a>
                            <a href="/tools/excel-to-pdf"><i class="fas fa-file-excel"></i> Excel to PDF</a>
                            <a href="/tools/jpg-to-pdf"><i class="fas fa-file-image"></i> JPG to PDF</a>
                            <a href="/tools/png-to-pdf"><i class="fas fa-file-image"></i> PNG to PDF</a>
                            <a href="/tools/html-to-pdf"><i class="fas fa-code"></i> HTML to PDF</a>
                            <a href="/tools/pptx-to-pdf"><i class="fas fa-file-powerpoint"></i> PPT to PDF</a>
                            <a href="/tools/csv-to-pdf"><i class="fas fa-file-csv"></i> CSV to PDF</a>
                            <a href="/tools/epub-to-pdf"><i class="fas fa-book"></i> EPUB to PDF</a>
                            
                            <a href="/tools/ods-to-pdf"><i class="fas fa-file-excel"></i> ODS to PDF</a>
                            <a href="/tools/rtf-to-pdf"><i class="fas fa-file-alt"></i> RTF to PDF</a>
                            <a href="/tools/txt-to-pdf"><i class="fas fa-file-alt"></i> TXT to PDF</a>
                            <a href="/tools/cbr-to-pdf"><i class="fas fa-book"></i> CBR to PDF</a>
                             <a href="/tools/cbz-to-pdf"><i class="fas fa-book"></i> CBZ to PDF</a>
                            <a href="/tools/fb2-to-pdf"><i class="fas fa-book"></i> FB2 to PDF</a>
                            <a href="/tools/zip-to-pdf"><i class="fas fa-file-archive"></i> ZIP to PDF</a>
                            <a href="/tools/wps-to-pdf"><i class="fas fa-file-word"></i> WPS to PDF</a>
                            <a href="/tools/wpd-to-pdf"><i class="fas fa-file-word"></i> WPD to PDF</a>
                            <a href="/tools/image-to-pdf"><i class="fas fa-image"></i> Image to PDF</a>
                        </div>
                    </li>
                    
                    <!-- Convert from PDF -->
                    <li class="dropdown">
                        <a href="#" class="dropdown-link">PDF to <i class="fas fa-chevron-down"></i></a>
                        <div class="dropdown-menu two-columns">
                            <a href="/tools/pdf-to-word"><i class="fas fa-file-word"></i> PDF to Word</a>
                            <a href="/tools/pdf-to-excel"><i class="fas fa-file-excel"></i> PDF to Excel</a>
                            <a href="/tools/pdf-to-jpg"><i class="fas fa-file-image"></i> PDF to JPG</a>
                            <a href="/tools/pdf-to-png"><i class="fas fa-file-image"></i> PDF to PNG</a>
                            <a href="/tools/pdf-to-html"><i class="fas fa-code"></i> PDF to HTML</a>
                            <a href="/tools/pdf-to-text"><i class="fas fa-file-alt"></i> PDF to Text</a>
                            <a href="/tools/pdf-to-csv"><i class="fas fa-file-csv"></i> PDF to CSV</a>
                            <a href="/tools/pdf-to-epub"><i class="fas fa-book"></i> PDF to EPUB</a>
                            <a href="/tools/pdf-to-base64"><i class="fas fa-code"></i> PDF to Base64</a>
                            <a href="/tools/pdf-to-image"><i class="fas fa-images"></i> PDF to Image</a>
                            <a href="/tools/pdf-to-ods"><i class="fas fa-file-excel"></i> PDF to ODS</a>
                            <a href="/tools/pdf-to-pptx"><i class="fas fa-file-powerpoint"></i> PDF to PPTX</a>
                            <a href="/tools/pdf-to-rtf"><i class="fas fa-file-alt"></i> PDF to RTF</a>
                            <a href="/tools/pdf-to-txt"><i class="fas fa-file-alt"></i> PDF to TXT</a>
                             
                             <a href="/tools/pdf-to-zip"><i class="fas fa-file-archive"></i> PDF to ZIP</a>
                              <a href="/tools/pdf-to-wps"><i class="fas fa-file-word"></i> PDF to WPS</a>
                               
                        </div>
                    </li>
                    
                    <!-- Security -->
                    <li class="dropdown">
                        <a href="#" class="dropdown-link">Security <i class="fas fa-chevron-down"></i></a>
                        <div class="dropdown-menu two-columns">
                            <a href="/tools/protect-pdf"><i class="fas fa-lock"></i> Protect PDF</a>
                            <a href="/tools/unlock-pdf"><i class="fas fa-unlock-alt"></i> Unlock PDF</a>
                            <a href="/tools/sign-pdf"><i class="fas fa-pen"></i> Sign PDF</a>
                            <a href="/tools/redact-pdf"><i class="fas fa-shield"></i> Redact PDF</a>
                            <a href="/tools/digital-sign-pdf"><i class="fas fa-pen"></i> Digital Sign PDF</a>
                            <a href="/tools/validate-signature-pdf"><i class="fas fa-pen"></i> Verify Sign</a>
                        </div>
                    </li>
                    
                    <!-- Optimize/More -->
                    <li class="dropdown">
                        <a href="#" class="dropdown-link">More <i class="fas fa-chevron-down"></i></a>
                        <div class="dropdown-menu two-columns">
                            <a href="/tools/crop-pdf"><i class="fas fa-crop"></i> Crop PDF</a>
                            <a href="/tools/resize-pdf"><i class="fas fa-arrows-alt"></i> Resize PDF</a>
                            <a href="/tools/grayscale-pdf"><i class="fas fa-adjust"></i> Grayscale PDF</a>
                            <a href="/tools/change-pdf-dpi"><i class="fas fa-chart-line"></i> Change DPI</a>
                            <a href="/tools/translate-pdf"><i class="fas fa-language"></i> Translate PDF</a>
                            
                            <a href="/tools/timestamp-pdf"><i class="fas fa-stamp"></i> Timestamp PDF</a>
                            <a href="/tools/repair-pdf"><i class="fas fa-tools"></i> Repair PDF</a>
                            <a href="/tools/remove-restrictions"><i class="fas fa-trash-alt"></i> Remove Restrictions</a>
                            <a href="/"><i class="fas fa-eye"></i> View All Tools</a>
                        </div>
                    </li>
                </ul>
            </div>
            
            <div class="auth-buttons">
                <?php if (isset($_SESSION['user_id'])): ?>
                    <a href="/user/dashboard.php" class="btn-dashboard">
                        <i class="fas fa-user-circle"></i> Dashboard
                    </a>
                <?php else: ?>
                    <a href="/user/login.php" class="btn-login">
                        <i class="fas fa-sign-in-alt"></i> Login
                    </a>
                    <a href="/user/register.php" class="btn-signup">
                        <i class="fas fa-user-plus"></i> Sign Up
                    </a>
                <?php endif; ?>
            </div>
            
            <button class="mobile-toggle" id="mobileToggleBtn">
                <i class="fas fa-bars"></i>
            </button>
        </div>
    </div>
</header>

<script>
const mobileToggleBtn = document.getElementById('mobileToggleBtn');
const mainNav = document.getElementById('mainNav');

if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        mainNav.classList.toggle('show');
    });
}

function initMobileDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(function(dropdown) {
        const link = dropdown.querySelector('.dropdown-link');
        if (link) {
            link.removeEventListener('click', handleDropdownClick);
            link.addEventListener('click', handleDropdownClick);
        }
    });
}

function handleDropdownClick(e) {
    if (window.innerWidth <= 1024) {
        e.preventDefault();
        e.stopPropagation();
        const dropdown = this.closest('.dropdown');
        document.querySelectorAll('.dropdown.open').forEach(function(d) {
            if (d !== dropdown) d.classList.remove('open');
        });
        dropdown.classList.toggle('open');
    }
}

document.addEventListener('click', function(event) {
    if (window.innerWidth <= 1024 && mainNav && mainNav.classList.contains('show')) {
        if (!mainNav.contains(event.target) && !mobileToggleBtn.contains(event.target)) {
            mainNav.classList.remove('show');
        }
    }
});

window.addEventListener('resize', function() {
    if (window.innerWidth > 1024) {
        if (mainNav) mainNav.classList.remove('show');
        document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    } else {
        initMobileDropdowns();
    }
});

initMobileDropdowns();
</script>