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
$tool_slug = 'pdf-sanitizer';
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
<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>



<main class="main-content1" id="main-content">
   
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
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
            background: #f1f5f9;
            border-color: #3b82f6;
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
            background: #2563eb;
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
            background: #e2e8f0;
            padding: 6px 16px;
            border-radius: 30px;
            color: #1e293b;
            font-size: 0.8rem;
            font-weight: 600;
        }

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .options-section {
            flex: 1.5;
            min-width: 300px;
        }

        .info-section {
            flex: 1.5;
            min-width: 280px;
            background: #f8fafc;
            border-radius: 1.5rem;
            padding: 1.5rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.25rem;
            color: #1e293b;
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #3b82f6;
            padding-left: 12px;
        }

        .stats-bar {
            background: #f1f5f9;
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
            color: #334155;
            font-weight: 500;
        }

        .stats-item i {
            margin-right: 6px;
        }

        .option-group {
            background: white;
            border-radius: 1rem;
            border: 1px solid #e2e8f0;
            margin-bottom: 1rem;
            overflow: hidden;
        }

        .option-header {
            background: #f8fafc;
            padding: 12px 15px;
            border-bottom: 1px solid #e2e8f0;
            font-weight: 600;
            color: #1e293b;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .option-list {
            padding: 12px 15px;
        }

        .option-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #f1f5f9;
        }

        .option-item:last-child {
            border-bottom: none;
        }

        .option-label {
            display: flex;
            align-items: center;
            gap: 10px;
            cursor: pointer;
        }

        .option-label i {
            width: 20px;
            color: #3b82f6;
        }

        .option-desc {
            font-size: 0.7rem;
            color: #64748b;
            margin-left: 30px;
        }

        input[type="checkbox"] {
            width: 18px;
            height: 18px;
            cursor: pointer;
            accent-color: #3b82f6;
        }

        .btn-sanitize {
            background: #3b82f6;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1rem;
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

        .btn-sanitize:hover:not(:disabled) {
            background: #2563eb;
            transform: translateY(-2px);
        }

        .btn-sanitize:disabled {
            background: #94a3b8;
            cursor: not-allowed;
        }

        .btn-secondary {
            background: #f1f5f9;
            color: #1e293b;
            padding: 0.7rem 1.2rem;
            border: 1px solid #cbd5e1;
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
            background: #e2e8f0;
            transform: translateY(-2px);
        }

        .progress-wrapper {
            margin-top: 1rem;
            background: #f1f5f9;
            border-radius: 1rem;
            padding: 1rem;
            text-align: center;
        }

        .progress-bar-container {
            background: white;
            border-radius: 30px;
            height: 8px;
            overflow: hidden;
            margin: 10px 0;
        }

        .progress-bar {
            background: #3b82f6;
            width: 0%;
            height: 100%;
            transition: width 0.3s ease;
        }

        .progress-msg {
            font-weight: 600;
            color: #334155;
            font-size: 0.85rem;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #f1f5f9;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .result-icon {
            font-size: 48px;
            color: #3b82f6;
            margin-bottom: 10px;
        }

        .action-buttons {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
            flex-wrap: wrap;
            justify-content: center;
        }

        .toast-message {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1e293b;
            color: white;
            padding: 12px 24px;
            border-radius: 60px;
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .hidden {
            display: none;
        }

        .footer {
            text-align: center;
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #e2e8f0;
            color: #94a3b8;
            font-size: 0.75rem;
        }

        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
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

        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #e2e8f0;
            border-top-color: #3b82f6;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .metadata-preview {
            background: #1e293b;
            border-radius: 8px;
            padding: 10px;
            font-family: monospace;
            font-size: 0.7rem;
            color: #a5f3fc;
            max-height: 200px;
            overflow: auto;
            margin-top: 10px;
        }

        @media (max-width: 780px) {
            .editor-layout {
                flex-direction: column;
            }
            .main-content {
                padding: 1.2rem;
            }
        }
        .warning-banner {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 12px 20px;
            margin: 1rem 2rem;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 12px;
            color: #92400e;
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-shield-alt"></i> PDF Sanitizer</h1>
        <p>Remove metadata, annotations, scripts, form fields, and hidden content</p>
       
    </div>

    <div class="warning-banner">
        <i class="fas fa-exclamation-triangle"></i>
        <div>
            <strong>Privacy Warning:</strong> Sanitized PDFs cannot be reversed. Make sure you keep a copy of the original if needed.
        </div>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #3b82f6;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #3b82f6;"></i></div>
                    <div class="icon-box"><i class="fas fa-shield-alt" style="font-size: 36px; color: #3b82f6;"></i></div>
                </div>
                <h3>Drop PDF file here</h3>
                <p>Upload a PDF to remove sensitive metadata and hidden content</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-shield-alt"></i> Sanitize</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Local Processing</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
                <span class="stats-item"><i class="fas fa-chart-line"></i> <span id="fileSizeDisplay">0 KB</span></span>
            </div>

            <div id="editorLayout" class="editor-layout">
                <div class="options-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> Sanitization Options</div>
                    
                    <div class="option-group">
                        <div class="option-header">
                            <i class="fas fa-tags"></i> Metadata & Document Info
                        </div>
                        <div class="option-list">
                            <div class="option-item">
                                <label class="option-label">
                                    <input type="checkbox" id="removeMetadata" checked>
                                    <i class="fas fa-info-circle"></i>
                                    <span>Remove Document Metadata</span>
                                </label>
                                <div class="option-desc">Author, title, subject, keywords, creation date, producer</div>
                            </div>
                            <div class="option-item">
                                <label class="option-label">
                                    <input type="checkbox" id="removeXMP" checked>
                                    <i class="fas fa-code"></i>
                                    <span>Remove XMP Metadata</span>
                                </label>
                                <div class="option-desc">Extended metadata, editing history, software info</div>
                            </div>
                        </div>
                    </div>

                    <div class="option-group">
                        <div class="option-header">
                            <i class="fas fa-comment"></i> Annotations & Markup
                        </div>
                        <div class="option-list">
                            <div class="option-item">
                                <label class="option-label">
                                    <input type="checkbox" id="removeAnnotations" checked>
                                    <i class="fas fa-comment"></i>
                                    <span>Remove Comments & Annotations</span>
                                </label>
                                <div class="option-desc">Sticky notes, highlights, underlines, strikeouts</div>
                            </div>
                            <div class="option-item">
                                <label class="option-label">
                                    <input type="checkbox" id="removeLinks" checked>
                                    <i class="fas fa-link"></i>
                                    <span>Remove Links & Destinations</span>
                                </label>
                                <div class="option-desc">Hyperlinks, internal links, named destinations</div>
                            </div>
                        </div>
                    </div>

                    <div class="option-group">
                        <div class="option-header">
                            <i class="fas fa-file-alt"></i> Form & Interactive Elements
                        </div>
                        <div class="option-list">
                            <div class="option-item">
                                <label class="option-label">
                                    <input type="checkbox" id="removeFormFields" checked>
                                    <i class="fas fa-check-square"></i>
                                    <span>Remove Form Fields</span>
                                </label>
                                <div class="option-desc">Text fields, checkboxes, radio buttons, dropdowns</div>
                            </div>
                            <div class="option-item">
                                <label class="option-label">
                                    <input type="checkbox" id="removeJavaScript" checked>
                                    <i class="fas fa-code"></i>
                                    <span>Remove JavaScript & Actions</span>
                                </label>
                                <div class="option-desc">Document scripts, button actions, calculation scripts</div>
                            </div>
                        </div>
                    </div>

                    <div class="option-group">
                        <div class="option-header">
                            <i class="fas fa-layer-group"></i> Hidden Content
                        </div>
                        <div class="option-list">
                            <div class="option-item">
                                <label class="option-label">
                                    <input type="checkbox" id="removeHiddenLayers" checked>
                                    <i class="fas fa-eye-slash"></i>
                                    <span>Flatten/Rasterize Layers</span>
                                </label>
                                <div class="option-desc">Convert all content to images (removes layers)</div>
                            </div>
                        </div>
                    </div>

                    <button id="sanitizeBtn" class="btn-sanitize">
                        <i class="fas fa-shield-alt"></i> Sanitize PDF
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-bar-container">
                            <div id="progressBar" class="progress-bar"></div>
                        </div>
                        <div id="progressMsg" class="progress-msg">Processing...</div>
                    </div>
                </div>

                <div class="info-section">
                    <div class="section-title"><i class="fas fa-info-circle"></i> Detected Metadata</div>
                    <div id="metadataPreview" class="metadata-preview">
                        Upload a PDF to view metadata
                    </div>
                    
                    <div class="info-box" style="background: #dbeafe; border-left-color: #3b82f6; padding: 10px; border-radius: 8px; margin-top: 1rem;">
                        <i class="fas fa-lightbulb"></i> <strong>What gets removed:</strong><br>
                        • Document properties (author, title, etc.)<br>
                        • Comments, highlights, sticky notes<br>
                        • Form fields and signatures<br>
                        • JavaScript and embedded scripts<br>
                        • Hidden layers and OCR text<br>
                        • File attachments and embedded files
                    </div>
                </div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="result-title">Sanitization Complete!</div>
                <div class="result-message" id="resultMessage">Your PDF has been sanitized</div>
                <div class="action-buttons">
                    <button id="downloadBtn" class="btn-upload"><i class="fas fa-download"></i> Download Sanitized PDF</button>
                    <button id="sanitizeAnotherBtn" class="btn-secondary"><i class="fas fa-plus"></i> Sanitize Another</button>
                </div>
            </div>

           
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <div id="loadingText" class="loading-text">Processing PDF...</div>
    </div>
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/139.js');
echo $js_content;
?>
</script>
   
    </main> 
   

<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>
<?php include_once '../../includes/footer.php'; ?>


