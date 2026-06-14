<?php
// Start output buffering
ob_start();

require_once 'inc/db.php';
require_once 'inc/helpers.php';
require_once 'inc/ads.php';

// Get site settings
$site_title = getSiteSetting('site_title', 'My Website');
$site_description = getSiteSetting('site_description', '');
$logo_text = getSiteSetting('logo_text', 'MyWebsite');
$head_scripts = getSiteSetting('head_scripts', '');

// Get menu items
$stmt = $pdo->query("SELECT * FROM menu_items WHERE is_active = 1 ORDER BY sort_order");
$menu_items = $stmt->fetchAll() ?? [];

// Set site_url
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$site_url = $protocol . '://' . $_SERVER['HTTP_HOST'];
$site_url = rtrim($site_url, '/');

// Set current URL
$current_url = $site_url . $_SERVER['REQUEST_URI'];

// Page meta
$page_meta = [
    'title' => 'Word to JPG Converter | ' . $site_title,
    'description' => 'Convert Word documents (.docx) to high-quality JPG images (Full document capture).',
    'keywords' => 'PDF tools, PDF editor, PDF converter, merge PDF, split PDF, compress PDF, PDF to Word, Word to PDF, PDF to JPG, JPG to PDF, PDF to PNG, PNG to PDF, PDF to Excel, Excel to PDF, PDF to PPT, PPT to PDF, rotate PDF, crop PDF, delete PDF pages, extract PDF pages, PDF to PDF/A, PDF to HTML, HTML to PDF, PDF to text, text to PDF, PDF to CSV, CSV to PDF, add page numbers to PDF, add watermark to PDF, remove watermark from PDF, protect PDF, unlock PDF, sign PDF, PDF form filler, OCR PDF, PDF optimizer, PDF resizer, PDF metadata editor, PDF to SVG, SVG to PDF, PDF to DWG, DWG to PDF, PDF to CAD, batch PDF processing, PDF API, free PDF tools, online PDF editor, secure PDF, PDF compressor, PDF merger, PDF splitter, free PDF tools online, best PDF editor free, compress PDF file size, merge PDF files online, convert PDF to Word free, split PDF by pages, rotate PDF permanently, remove password from PDF, add signature to PDF, extract images from PDF, PDF to JPG high quality, Excel to PDF converter free, batch PDF compression, secure PDF encryption, OCR PDF to text, PDF form filler free, reduce PDF size online, combine PDF files, rearrange PDF pages, PDF annotation tool',
    'author' => $site_title,
    'canonical_url' => $current_url,
    'robots' => 'index, follow',
    'og_image' => $site_url . '/assets/images/tw-og.jpg',
    'twitter_image' => $site_url . '/assets/1-twitter.jpg',
    'body_class' => 'word-to-jpg-converter-page'
];

// Include and render header
require_once 'includes/header.php';
if (function_exists('renderHeader')) {
    renderHeader($page_meta);
}
?>

<!-- Breadcrumbs with SVG Home Icon -->
<div class="breadcrumbs" itemscope itemtype="https://schema.org/BreadcrumbList">
    <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
        <a href="<?php echo $site_url; ?>/" itemprop="item">
            <!-- Home SVG Icon -->
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2h-5v-8H9v8H5a2 2 0 0 1-2-2z"/>
            </svg>
            <span itemprop="name">Home</span>
        </a>
        <meta itemprop="position" content="1">
    </span>
    <span>/</span>
    <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
        <span itemprop="name">Word to JPG Converter</span>
        <meta itemprop="position" content="2">
    </span>
</div>
 <!-- Header Ad -->
    <div class="ad-container ad-header">
        <?php displayAd('header'); ?>
    </div>
<main class="main-content1" id="main-content">
  
    <script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.4.2/mammoth.browser.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <style>
      
        .converter-container {
            max-width: 90%;
            width: 100%;
            background: white;
            border-radius: 2rem;
            box-shadow: 0 20px 40px rgba(220, 38, 38, 0.15);
            overflow: hidden;
            margin:0 auto;
        }

        .header {
            background: #dc2626;
            padding: 1.4rem 2rem;
            color: white;
            text-align: center;
        }

        .header h1 {
            font-weight: 700;
            font-size: 1.85rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
        }

        .header p {
            opacity: 0.9;
            margin-top: 6px;
            font-size: 0.9rem;
        }

        .format-badges {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            justify-content: center;
            margin-top: 10px;
        }

        .format-badge {
            background: rgba(255,255,255,0.2);
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.7rem;
            font-weight: 500;
        }

        .main-content {
            padding: 2rem;
        }

        .upload-area {
            background: #fef2f2;
            border: 3px dashed #f87171;
            border-radius: 2rem;
            padding: 3rem 2rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }

        .upload-area.drag-over {
            background: #fee2e2;
            border-color: #dc2626;
            transform: scale(0.98);
        }

        .upload-icon {
            font-size: 56px;
            color: #dc2626;
            margin-bottom: 16px;
        }

        .upload-area h3 {
            font-size: 1.3rem;
            margin-bottom: 8px;
            color: #1f2937;
        }

        .upload-area p {
            color: #6b7280;
            margin-bottom: 20px;
        }

        .btn-upload {
            background: #dc2626;
            border: none;
            padding: 0.8rem 2rem;
            border-radius: 60px;
            font-size: 1rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            margin-top: 15px;
        }

        .btn-upload:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .badges-container {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 25px;
            flex-wrap: wrap;
        }

        .badge-item {
            display: flex;
            align-items: center;
            gap: 8px;
            background: #fee2e2;
            padding: 6px 16px;
            border-radius: 30px;
            color: #dc2626;
            font-size: 0.8rem;
            font-weight: 600;
        }

        .controls-section {
            display: flex;
            gap: 1.5rem;
            margin-top: 1.5rem;
            flex-wrap: wrap;
        }

        .control-group {
            flex: 1;
            min-width: 200px;
        }

        .control-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .control-group label i {
            color: #dc2626;
            margin-right: 6px;
        }

        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #fecaca;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        input[type="range"] {
            padding: 0;
            cursor: pointer;
        }

        .quality-section {
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1rem;
            margin-top: 1rem;
            border: 1px solid #fecaca;
        }

        .quality-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }

        .quality-value {
            color: #dc2626;
            font-weight: 600;
        }

        .preview-section {
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.5rem;
            margin-top: 1.5rem;
            border: 1px solid #fecaca;
        }

        .preview-title {
            font-size: 1.1rem;
            font-weight: 700;
            color: #dc2626;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 3px solid #dc2626;
            padding-left: 10px;
        }

        .content-container {
            background: white;
            border-radius: 1rem;
            border: 1px solid #fecaca;
            padding: 1.5rem;
            max-height: 500px;
            overflow-y: auto;
            font-family: 'Segoe UI', Arial, sans-serif;
            line-height: 1.6;
        }

        .content-container h1, .content-container h2, .content-container h3 {
            color: #dc2626;
            margin: 15px 0 10px 0;
        }

        .content-container p {
            margin: 10px 0;
        }

        .content-container ul, .content-container ol {
            margin: 10px 0 10px 30px;
        }

        .action-section {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
            flex-wrap: wrap;
        }

        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 50px;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-primary {
            background: #dc2626;
            color: white;
        }

        .btn-primary:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-primary:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .btn-success {
            background: #10b981;
            color: white;
        }

        .btn-success:hover:not(:disabled) {
            background: #059669;
            transform: translateY(-2px);
        }

        .btn-outline {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-outline:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

        .spinner {
            width: 40px;
            height: 40px;
            border: 3px solid #fecaca;
            border-top: 3px solid #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            display: none;
        }

        .loading-overlay.show {
            display: flex;
        }

        .loading-card {
            background: white;
            padding: 30px;
            border-radius: 20px;
            text-align: center;
            min-width: 280px;
        }

        .loading-text {
            font-weight: 600;
            color: #dc2626;
            margin-top: 10px;
        }

        .toast-message {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1f2937;
            color: white;
            padding: 12px 24px;
            border-radius: 60px;
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.9rem;
            box-shadow: 0 10px 20px rgba(0,0,0,0.2);
            animation: slideIn 0.3s ease;
            z-index: 10000;
        }

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(100px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        .error-message {
            background: #fee2e2;
            color: #dc2626;
            padding: 12px;
            border-radius: 1rem;
            margin-top: 1rem;
            display: none;
            font-size: 0.85rem;
        }

        @media (max-width: 780px) {
            .main-content {
                padding: 1.2rem;
            }
            .header h1 {
                font-size: 1.4rem;
            }
            .controls-section {
                flex-direction: column;
            }
            .action-section {
                flex-direction: column;
            }
            .btn {
                justify-content: center;
            }
        }
    </style>

<div class="converter-container">
    <div class="header">
        <h1><i class="fas fa-file-word"></i> Word to JPG Converter</h1>
        <p>Convert Word documents (.docx) to high-quality JPG images (Full document capture)</p>
        <div class="format-badges">
            <span class="format-badge">DOCX to JPG</span>
            <span class="format-badge">Full Page Capture</span>
            <span class="format-badge">Adjustable Quality</span>
            <span class="format-badge">Free Tool</span>
        </div>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon"><i class="fas fa-file-word"></i></div>
                <h3>Drop Word file here</h3>
                <p>Supports .docx files</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".docx" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="quality-section">
                <div class="quality-header">
                    <span><i class="fas fa-chart-line"></i> JPG Quality</span>
                    <span class="quality-value" id="qualityValue">85%</span>
                </div>
                <input type="range" id="qualitySlider" min="10" max="100" value="85" step="1">
                <p style="font-size: 0.7rem; color: #6b7280; margin-top: 8px;">
                    Higher quality = Better image but larger file size
                </p>
            </div>

            <div class="preview-section">
                <div class="preview-title"><i class="fas fa-eye"></i> Document Preview</div>
                <div class="content-container" id="contentContainer">
                    <p style="text-align: center; color: #6b7280;">No file selected. Upload a Word document to see preview.</p>
                </div>
            </div>

            <div class="error-message" id="errorMessage"></div>

            <div class="action-section">
                <button class="btn btn-primary" id="convertBtn" disabled>
                    <i class="fas fa-image"></i> Convert to JPG
                </button>
                <button class="btn btn-success" id="downloadBtn" disabled>
                    <i class="fas fa-download"></i> Download JPG
                </button>
                <button class="btn btn-outline" id="resetBtn">
                    <i class="fas fa-redo"></i> Reset
                </button>
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="spinner"></div>
        <div id="loadingText" class="loading-text">Processing Word document...</div>
    </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.4.2/mammoth.browser.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/152.js');
echo $js_content;
?>
</script>
   
    </main> 
    <div class="ad-container ad-footer">
    <?php displayAd('homepage_top'); ?>
</div>
   
    <!-- Popular PDF Tools Section -->
    <div class="popular-tools-section">
        <div class="popular-tools-grid">
            <?php
            // Include the popular.php file
            if (file_exists('admin/popular.php')) {
                require_once 'admin/popular.php';
                
                // If popular.php has a function to display tools
                if (function_exists('displayPopularTools')) {
                    displayPopularTools();
                } 
            } else {
                echo '<div class="error-message">Popular tools section coming soon!</div>';
            }
            ?>
        </div>
    </div>


<!-- Footer Ad -->
<div class="ad-container ad-footer">
    <?php displayAd('footer'); ?>
</div>

<button id="backToTop" title="Back to Top">↑</button>

<script>
// Show/hide Back to Top button on scroll
window.addEventListener("scroll", function () {
    const btn = document.getElementById("backToTop");
    if (btn) {
        btn.style.display = window.scrollY > 300 ? "block" : "none";
    }
});

// Scroll smoothly to top on click
document.getElementById("backToTop")?.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});
</script>

<!-- JSON-LD Schema for SEO -->
<script type="application/ld+json">
{
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Word to JPG Converter",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Convert Word documents (.docx) to high-quality JPG images (Full document capture).",
    "url": "<?php echo $current_url; ?>",
    "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
    }
}
</script>

<?php
// Include and render footer
require_once 'includes/footer.php';
if (function_exists('renderFooter')) {
    renderFooter();
}
?>