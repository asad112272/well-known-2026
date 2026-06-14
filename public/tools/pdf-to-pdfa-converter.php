<?php
session_start();
require_once '../../includes/config.php';
require_once '../../includes/db.php';
require_once '../../includes/functions.php';

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-lock" style="font-size: 60px; color: #f59e0b; margin-bottom: 20px;"></i>
        <h1>Starter Tool</h1>
        <p>This tool requires a <strong>Starter or Pro plan</strong>.</p>
        <p>Please <a href="/user/login.php">login</a> or <a href="/user/register.php">register</a> to access this tool.</p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">View Plans</a>
    </div>
    <?php
    

<!-- Tool Content Section (Editable from Admin) -->
<?php
$tool_slug = 'pdf-to-pdfa-converter';
$tool_content = getSetting('tool_content_' . $tool_slug, '');

if (!empty($tool_content)) {
    echo '<div class="tool-content-section" style="max-width: 900px; margin: 50px auto; background: white; border-radius: 20px; padding: 40px; box-shadow: 0 5px 20px rgba(0,0,0,0.05);">';
    echo $tool_content;
    echo '</div>';
}
?>

include_once '../../includes/footer.php';
    exit;
}

// Check if user has Starter or Pro plan
$stmt = db()->prepare("SELECT p.slug FROM users u JOIN plans p ON u.plan_id = p.id WHERE u.id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user_plan = $stmt->fetch();

if ($user_plan['slug'] !== 'starter' && $user_plan['slug'] !== 'pro') {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-crown" style="font-size: 60px; color: #f59e0b; margin-bottom: 20px;"></i>
        <h1>Upgrade Required</h1>
        <p>This tool requires a <strong>Starter or Pro plan</strong>.</p>
        <p>Your current plan: <strong><?php echo ucfirst($user_plan['slug']); ?></strong></p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Upgrade Now</a>
    </div>
    <?php
    include_once '../../includes/footer.php';
    exit;
}

include_once '../../includes/header.php';
?>
<main class="main-content1" id="main-content">
  
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@latest/Sortable.min.js"></script>
    <style>
       .card {
            background: #fff;
            border-radius: 30px;
            box-shadow: 0 20px 40px rgba(220, 38, 38, 0.15);
            overflow: hidden;
            padding:20px 40px;
            max-width:94%;
            margin:0 auto;
            border:1px solid #ddd;
        }
        
        .headert {
            background: transparent;
            padding: 0;
            text-align: center;
            color: #333;
        }
        
        .headert h1 {
            font-size: 2rem;
            margin-bottom: 0;
        }
        
        .headert p {
            opacity: 0.95;
        }
        
       
   .upload-area {
    border-radius: 20px;
    padding: 48px;
    text-align: center;
    transition: all 0.3s;
    cursor: pointer;
    margin: 25px auto 30px auto;
    position: relative;
    overflow: hidden;
    min-height: 200px;
    
    /* Background image settings */
    background-image: url('images/tool-background.png');
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
    background-color: #fef2f2;
    
    /* 3 Different Border Styles */
    box-shadow: 
        0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
    
    /* Remove default border */
    border: 6px solid #fef2f2;
}

.upload-area:hover {
    transform: translateY(-5px);
    box-shadow: 
          0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
        0 10px 30px rgba(220, 38, 38, 0.15);
    background-size: 85%;
}

        .upload-area.drag-over {
            background: #fee2e2;
            border-color: #dc2626;
            transform: scale(0.98);
        }

        .upload-icon-wrapper {
            margin-bottom: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            flex-wrap: wrap;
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

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .files-section {
            flex: 2;
            min-width: 300px;
        }

        .settings-section {
            flex: 1.5;
            min-width: 320px;
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
            max-height: 85vh;
            overflow-y: auto;
        }

        .settings-section::-webkit-scrollbar {
            width: 6px;
        }

        .settings-section::-webkit-scrollbar-track {
            background: #fee2e2;
            border-radius: 3px;
        }

        .settings-section::-webkit-scrollbar-thumb {
            background: #dc2626;
            border-radius: 3px;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #dc2626;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #dc2626;
            padding-left: 12px;
        }

        .setting-group {
            margin-bottom: 1.2rem;
            border-bottom: 1px solid #fecaca;
            padding-bottom: 1rem;
        }

        .setting-group:last-child {
            border-bottom: none;
        }

        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .setting-group label i {
            color: #dc2626;
            width: 20px;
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

        .checkbox-group {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-top: 5px;
        }

        .checkbox-group input {
            width: auto;
            cursor: pointer;
            transform: scale(1.1);
        }

        .checkbox-group label {
            margin-bottom: 0;
            cursor: pointer;
        }

        .btn-convert {
            background: #dc2626;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1.1rem;
            font-weight: bold;
            color: white;
            margin-top: 1rem;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }

        .btn-convert:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-convert:disabled {
            background: #fca5a5;
            cursor: not-allowed;
            transform: none;
        }

        .progress-circle {
            width: 60px;
            height: 60px;
            position: relative;
            margin: 20px auto;
        }

        .progress-circle svg {
            transform: rotate(-90deg);
        }

        .progress-circle circle {
            fill: none;
            stroke-width: 4;
        }

        .progress-circle .bg {
            stroke: #fecaca;
        }

        .progress-circle .fill {
            stroke: #dc2626;
            stroke-dasharray: 163.36;
            stroke-dashoffset: 163.36;
            transition: stroke-dashoffset 0.3s ease;
        }

        .progress-text-circle {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 0.8rem;
            font-weight: bold;
            color: #dc2626;
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #fee2e2;
            border-radius: 1rem;
            padding: 1rem;
            text-align: center;
        }

        .progress-text {
            margin-top: 10px;
            font-weight: 600;
            color: #b91c1c;
            text-align: center;
            font-size: 0.85rem;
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
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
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

        .hidden {
            display: none;
        }

        .btn-secondary {
            background: #fef2f2;
            color: #dc2626;
            padding: 0.6rem 1.2rem;
            border: 1px solid #fecaca;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-secondary:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

        .converted-section {
            margin-top: 1.5rem;
        }

        .converted-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.2rem;
            flex-wrap: wrap;
            gap: 10px;
        }

        .converted-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #dc2626;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #dc2626;
            padding-left: 12px;
        }

        .action-buttons {
            display: flex;
            gap: 10px;
        }

        .converted-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 1rem;
            max-height: 500px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .converted-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #fecaca;
            transition: all 0.2s;
        }

        .converted-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
        }

        .converted-preview {
            height: auto;
            background: #fef2f2;
            padding: 15px;
        }

        .info-text {
            font-size: 0.85rem;
            color: #334155;
            margin-bottom: 10px;
        }

        .info-text i {
            color: #dc2626;
            width: 20px;
        }

        .download-icon {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #dc2626;
            color: white;
            padding: 8px 16px;
            border-radius: 25px;
            font-size: 0.85rem;
            cursor: pointer;
            transition: all 0.2s;
            margin: 10px auto 0;
            width: fit-content;
        }

        .download-icon:hover {
            background: #b91c1c;
        }

        @media (max-width: 780px) {
            .editor-layout {
                flex-direction: column;
            }
            .main-content {
                padding: 1.2rem;
            }
            .header h1 {
                font-size: 1.4rem;
            }
            .converted-header {
                flex-direction: column;
                align-items: flex-start;
            }
            .action-buttons {
                width: 100%;
                justify-content: flex-start;
            }
            .converted-grid {
                grid-template-columns: 1fr;
            }
            .settings-section {
                max-height: none;
            }
        }

        .stats-bar {
            background: #fee2e2;
            padding: 10px 15px;
            border-radius: 10px;
            margin-bottom: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .stats-item {
            font-size: 0.85rem;
            color: #b91c1c;
            font-weight: 500;
        }

        .stats-item i {
            margin-right: 6px;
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
            min-width: 250px;
        }

        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #fecaca;
            border-top-color: #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        .compliance-badge {
            background: #dc2626;
            color: white;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 0.7rem;
            font-weight: 600;
            display: inline-block;
            margin-top: 10px;
        }

        .help-text {
            font-size: 0.7rem;
            color: #6b7280;
            margin-top: 4px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-file-pdf"></i> PDF to PDF/A Converter</h1>
        <p>Convert PDF to PDF/A archival format • ISO 19005 compliant • Long-term preservation</p>
       
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-archive" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop PDF files here</h3>
                <p>Convert to PDF/A archival format with advanced compliance options</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar" id="statsBar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
                <span class="stats-item"><i class="fas fa-chart-line"></i> <span id="fileSizeDisplay">-</span></span>
            </div>
            
            <div class="editor-layout">
                <div class="files-section">
                    <div class="section-title"><i class="fas fa-images"></i> PDF Pages Preview</div>
                    <div id="pageGrid" class="file-grid"></div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> PDF/A Settings</div>
                    
                    <!-- Compliance Level -->
                    <div class="setting-group">
                        <label><i class="fas fa-tag"></i> Compliance Level</label>
                        <select id="complianceLevel">
                            <option value="PDF/A-1b" selected>PDF/A-1b (Level B - Basic, ISO 19005-1:2005)</option>
                            <option value="PDF/A-2b">PDF/A-2b (Level B - Basic, ISO 19005-2:2011)</option>
                            <option value="PDF/A-3b">PDF/A-3b (Level B - Basic, ISO 19005-3:2012)</option>
                        </select>
                        <div class="help-text">PDF/A-1b is most widely supported. PDF/A-2b/3b support layers and additional features.</div>
                    </div>

                    <!-- Font Handling -->
                    <div class="setting-group">
                        <label><i class="fas fa-font"></i> Font Embedding</label>
                        <select id="embedFonts">
                            <option value="true" selected>Embed All Fonts (Recommended for archival)</option>
                            <option value="subset">Subset Embedding (Smaller file size)</option>
                            <option value="false">No Font Embedding (Not recommended)</option>
                        </select>
                        <div class="help-text">Full embedding ensures text renders identically on any device.</div>
                    </div>

                    <!-- Color Space -->
                    <div class="setting-group">
                        <label><i class="fas fa-palette"></i> Color Space</label>
                        <select id="colorSpace">
                            <option value="rgb" selected>RGB (Standard for screens)</option>
                            <option value="cmyk">CMYK (Professional printing)</option>
                            <option value="gray">Grayscale (Archival, smaller size)</option>
                            <option value="deviceN">DeviceN (Special colors)</option>
                        </select>
                        <div class="help-text">RGB is best for digital viewing. CMYK for print production.</div>
                    </div>

                    <!-- Output Intent -->
                    <div class="setting-group">
                        <label><i class="fas fa-chart-line"></i> Output Intent</label>
                        <select id="outputIntent">
                            <option value="sRGB" selected>sRGB IEC61966-2.1</option>
                            <option value="AdobeRGB">Adobe RGB (1998)</option>
                            <option value="CoatedFOGRA39">Coated FOGRA39 (Europe)</option>
                            <option value="USWebCoatedSWOP">US Web Coated SWOP</option>
                            <option value="none">None</option>
                        </select>
                        <div class="help-text">Defines color interpretation for consistent rendering across devices.</div>
                    </div>

                    <!-- Metadata Options -->
                    <div class="setting-group">
                        <label><i class="fas fa-info-circle"></i> Metadata & Document Info</label>
                        <div class="checkbox-group">
                            <input type="checkbox" id="includeXMP" checked>
                            <label for="includeXMP">Include XMP Metadata</label>
                        </div>
                        <div class="checkbox-group">
                            <input type="checkbox" id="includeDocInfo" checked>
                            <label for="includeDocInfo">Include Document Information (Title, Author, Subject)</label>
                        </div>
                        <div class="checkbox-group">
                            <input type="checkbox" id="includeThumbnails">
                            <label for="includeThumbnails">Include Page Thumbnails</label>
                        </div>
                    </div>

                    <!-- Image Compression -->
                    <div class="setting-group">
                        <label><i class="fas fa-compress"></i> Image Compression</label>
                        <select id="imageCompression">
                            <option value="auto" selected>Automatic (JPEG2000 for PDF/A-2/3)</option>
                            <option value="jpeg">JPEG (Lossy, smaller file)</option>
                            <option value="jpeg2000">JPEG2000 (Better quality, PDF/A-2/3 only)</option>
                            <option value="lossless">Lossless (Largest file, best quality)</option>
                        </select>
                    </div>

                    <!-- Text Recognition -->
                    <div class="setting-group">
                        <label><i class="fas fa-text-height"></i> Text Layer</label>
                        <select id="textLayer">
                            <option value="preserve" selected>Preserve Original Text</option>
                            <option value="ocr">OCR (Convert scanned images to text)</option>
                            <option value="none">Remove Text Layer (Images only)</option>
                        </select>
                        <div class="help-text">OCR converts scanned PDFs to searchable text.</div>
                    </div>

                    <!-- Security Options -->
                    <div class="setting-group">
                        <label><i class="fas fa-lock"></i> Security & Restrictions</label>
                        <div class="checkbox-group">
                            <input type="checkbox" id="disablePrinting">
                            <label for="disablePrinting">Disable Printing</label>
                        </div>
                        <div class="checkbox-group">
                            <input type="checkbox" id="disableCopying">
                            <label for="disableCopying">Disable Text Copying</label>
                        </div>
                        <div class="checkbox-group">
                            <input type="checkbox" id="disableModification">
                            <label for="disableModification">Disallow Document Modification</label>
                        </div>
                    </div>

                    <!-- Transparency Handling -->
                    <div class="setting-group">
                        <label><i class="fas fa-layer-group"></i> Transparency Handling</label>
                        <select id="transparencyHandling">
                            <option value="flatten" selected>Flatten Transparency (PDF/A-1 compatible)</option>
                            <option value="preserve">Preserve Transparency (PDF/A-2/3 only)</option>
                        </select>
                    </div>

                    <!-- Validation -->
                    <div class="setting-group">
                        <label><i class="fas fa-check-double"></i> Validation</label>
                        <div class="checkbox-group">
                            <input type="checkbox" id="validateAfter" checked>
                            <label for="validateAfter">Validate after conversion (Check PDF/A compliance)</label>
                        </div>
                        <div class="checkbox-group">
                            <input type="checkbox" id="strictMode">
                            <label for="strictMode">Strict Mode (Reject non-compliant elements)</label>
                        </div>
                    </div>

                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-archive"></i> Convert to PDF/A
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-circle">
                            <svg width="60" height="60">
                                <circle class="bg" cx="30" cy="30" r="26" stroke="#fecaca" stroke-width="4" fill="none"/>
                                <circle class="fill" cx="30" cy="30" r="26" stroke="#dc2626" stroke-width="4" fill="none" stroke-dasharray="163.36" stroke-dashoffset="163.36"/>
                            </svg>
                            <div id="progressPercent" class="progress-text-circle">0%</div>
                        </div>
                        <div id="progressMsg" class="progress-text">Ready to convert</div>
                    </div>
                </div>
            </div>

            <div id="convertedSection" class="hidden">
                <div class="converted-header">
                    <div class="converted-title">
                        <i class="fas fa-check-circle"></i> PDF/A Converted File
                    </div>
                    <div class="action-buttons">
                        <button id="downloadBtn" class="btn-secondary" style="background:#dc2626; color:white; border:none;">
                            <i class="fas fa-download"></i> Download PDF/A
                        </button>
                        <button id="convertAnotherBtn" class="btn-secondary">
                            <i class="fas fa-plus"></i> Convert Another
                        </button>
                    </div>
                </div>
                <div id="convertedGrid" class="converted-grid"></div>
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <p id="loadingText">Processing PDF file...</p>
    </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/48.js');
echo $js_content;
?>
</script>
   
    </main> 
     <?php include_once '../../includes/footer.php'; ?>