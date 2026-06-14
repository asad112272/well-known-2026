<?php
session_start();

// Simple header include - no complex functions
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
    <script src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"></script>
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
        
       
   .upload-zone {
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

.upload-zone:hover {
    transform: translateY(-5px);
    box-shadow: 
          0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
        0 10px 30px rgba(220, 38, 38, 0.15);
    background-size: 85%;
}     
        .upload-zone.drag-over {
            background: #fee2e2;
            border-color: #dc2626;
            transform: scale(0.98);
        }

        .upload-icon {
            font-size: 70px;
            color: #dc2626;
            margin-bottom: 16px;
        }

        .btn {
            padding: 10px 28px;
            border: none;
            border-radius: 60px;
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

        .btn-primary:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-success {
            background: #10b981;
            color: white;
        }

        .btn-outline {
            background: white;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-outline:hover {
            background: #fef2f2;
        }

        .hidden {
            display: none !important;
        }

        /* Editor Layout */
        .editor-layout {
            display: none;
            grid-template-columns: 350px 1fr;
            gap: 0;
        }

        .sidebar {
            background: #fefaf8;
            border-right: 1px solid #fecaca;
            padding: 1.5rem;
            max-height: 85vh;
            overflow-y: auto;
        }

        .file-card {
            background: white;
            border-radius: 1.2rem;
            padding: 1rem;
            border: 1px solid #fecaca;
            margin-bottom: 1.5rem;
        }

        .section-title {
            font-size: 0.9rem;
            font-weight: 700;
            color: #dc2626;
            margin: 1.2rem 0 0.8rem 0;
            border-left: 3px solid #dc2626;
            padding-left: 10px;
        }

        .preset-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            background: white;
            padding: 0.8rem;
            border-radius: 1rem;
            border: 1px solid #fecaca;
        }

        .preset-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
            cursor: pointer;
            padding: 6px;
            border-radius: 12px;
            transition: 0.1s;
        }

        .preset-item.active {
            background: #fee2e2;
            outline: 2px solid #dc2626;
        }

        .color-circle {
            width: 44px;
            height: 44px;
            border-radius: 12px;
            border: 2px solid white;
            box-shadow: 0 1px 4px rgba(0,0,0,0.1);
        }

        .custom-color-box {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            border: 1px solid #fecaca;
            margin-bottom: 1rem;
        }

        .color-row {
            display: flex;
            gap: 12px;
            margin-top: 8px;
        }

        #customColor {
            width: 60px;
            height: 50px;
            border: 2px solid #fecaca;
            border-radius: 12px;
        }

        .hex-input {
            flex: 1;
            padding: 10px;
            border: 1px solid #fecaca;
            border-radius: 12px;
            font-family: monospace;
        }

        .action-stack {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 1rem;
        }

        .btn-full {
            width: 100%;
            justify-content: center;
        }

        /* Preview Area */
        .preview-area {
            padding: 1.5rem;
        }

        .preview-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 1rem;
        }

        .page-controls {
            display: flex;
            gap: 8px;
            align-items: center;
            background: #fef2f2;
            padding: 4px 14px;
            border-radius: 60px;
        }

        .canvas-wrapper {
            background: #f9fafb;
            border-radius: 1.2rem;
            border: 1px solid #fecaca;
            overflow: auto;
            min-height: 520px;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 1rem;
        }

        #previewCanvas {
            max-width: 100%;
            height: auto;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            border-radius: 8px;
        }

        .footer-bar {
            display: flex;
            gap: 12px;
            margin-top: 1.5rem;
        }

        .toast-container {
            position: fixed;
            bottom: 30px;
            right: 30px;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .toast {
            background: #1f2937;
            color: white;
            padding: 10px 20px;
            border-radius: 50px;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.2s ease;
        }

        .toast.success { background: #065f46; border-left: 4px solid #10b981; }
        .toast.error { background: #991b1b; border-left: 4px solid #ef4444; }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .spinner-sm {
            width: 18px;
            height: 18px;
            border: 2px solid white;
            border-top: 2px solid transparent;
            border-radius: 50%;
            animation: spin 0.6s linear infinite;
            display: inline-block;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        @media (max-width: 860px) {
            .editor-layout {
                grid-template-columns: 1fr;
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-pen-fancy"></i> PDF Text Color Changer Pro</h1>
        <p>HD Precision • No Ink Spreading • Perfect Text Edge Detection</p>
       
    </div>

    <div class="main-content">
        <!-- Upload Section -->
        <div id="uploadSection">
            <div class="upload-zone" id="dropZone">
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Upload PDF Document</h3>
                <p style="color:#6b7280; margin-bottom: 20px;">Drag & drop or click to browse</p>
                <input type="file" id="pdfInput" accept=".pdf" hidden>
                <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Select PDF</button>
            </div>
        </div>

        <!-- Editor Layout -->
        <div id="editorLayout" class="editor-layout">
            <div class="sidebar">
                <div class="file-card">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div style="width: 45px; height: 45px; background: #dc2626; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white;"><i class="fas fa-file-pdf"></i></div>
                        <div>
                            <div style="font-weight: 700;" id="fileName">document.pdf</div>
                            <div style="font-size: 0.7rem; color: #6b7280;"><span id="pageCount">0</span> pages • <span id="fileSize">0 KB</span></div>
                        </div>
                    </div>
                </div>

                <div class="section-title"><i class="fas fa-palette"></i> Preset Colors</div>
                <div class="preset-grid" id="presetGrid"></div>

                <div class="section-title"><i class="fas fa-eyedropper"></i> Custom Color</div>
                <div class="custom-color-box">
                    <div class="color-row">
                        <input type="color" id="customColor" value="#dc2626">
                        <input type="text" id="customHex" class="hex-input" placeholder="#RRGGBB" maxlength="7">
                        <button class="btn btn-primary" id="applyCustom" style="padding: 8px 16px;">Apply</button>
                    </div>
                </div>

                <div class="action-stack">
                    <button class="btn btn-success btn-full" id="applyAllBtn">
                        <i class="fas fa-paint-brush"></i> Apply to All Pages (HD)
                    </button>
                    <button class="btn btn-outline btn-full" id="resetBtn">
                        <i class="fas fa-undo-alt"></i> Reset to Black
                    </button>
                    <button class="btn btn-outline btn-full" id="newDocBtn">
                        <i class="fas fa-plus-circle"></i> New Document
                    </button>
                </div>
                <div style="font-size: 0.7rem; margin-top: 1rem; text-align: center; color: #6b7280;">
                    <i class="fas fa-info-circle"></i> Advanced algorithm: only text pixels change — images, backgrounds, graphics remain perfect
                </div>
            </div>

            <div class="preview-area">
                <div class="preview-toolbar">
                    <div class="section-title" style="margin: 0;"><i class="fas fa-eye"></i> Live Preview (HD)</div>
                    <div class="page-controls">
                        <button class="btn btn-outline" id="prevPage" style="padding: 6px 12px;"><i class="fas fa-chevron-left"></i></button>
                        <span style="font-weight: 600;" id="pageIndicator">1/1</span>
                        <button class="btn btn-outline" id="nextPage" style="padding: 6px 12px;"><i class="fas fa-chevron-right"></i></button>
                        <select id="zoomSelect" class="btn-outline" style="padding: 6px 8px;">
                            <option value="0.6">60%</option>
                            <option value="0.8">80%</option>
                            <option value="1" selected>100%</option>
                            <option value="1.2">120%</option>
                            <option value="1.5">150%</option>
                        </select>
                    </div>
                </div>
                <div class="canvas-wrapper">
                    <canvas id="previewCanvas"></canvas>
                </div>
                <div class="footer-bar">
                    <button class="btn btn-primary" id="downloadBtn" style="flex:1;">
                        <i class="fas fa-download"></i> Download HD PDF (Text Color Changed)
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
<div class="toast-container" id="toastContainer"></div>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/122.js');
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
<?php
// Get tool content from database
$tool_slug = 'change-pdf-text-color';
$tool_content = '';

try {
    $stmt = db()->prepare("SELECT setting_value FROM settings WHERE setting_key = ?");
    $stmt->execute(['tool_content_' . $tool_slug]);
    $row = $stmt->fetch();
    if ($row && !empty($row['setting_value'])) {
        $tool_content = $row['setting_value'];
    }
} catch (Exception $e) {
    $tool_content = '';
}

if (empty($tool_content)) {
    $tool_content = '<!-- Your default HTML content here -->';
}
?>

<div class="tool-content-section">
    <?php echo $tool_content; ?>
</div>
<!-- ========== END OF ADDED SECTION ========== -->

<!-- Below Tool Ads -->
<?php
$below_tool_ads = getSetting('below_tool_ads', '');
if (!empty($below_tool_ads)) {
    echo '<div class="below-tool-ads" style="text-align: center; margin: 30px 0;">' . $below_tool_ads . '</div>';
}
?>

<?php
include_once '../../includes/footer.php';
?>