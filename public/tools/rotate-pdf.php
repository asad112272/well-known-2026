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

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .pages-section {
            flex: 2;
            min-width: 300px;
        }

        .settings-section {
            flex: 1.3;
            min-width: 280px;
            background: #fef2f2;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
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

        .file-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 1rem;
            max-height: 500px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .file-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #fecaca;
            cursor: grab;
            position: relative;
            transition: all 0.2s;
        }

        .file-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
        }

        .preview-area {
            height: 160px;
            background: #fef2f2;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
        }

        .preview-img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }

        .page-number {
            padding: 8px;
            text-align: center;
            font-size: 0.75rem;
            color: #334155;
            background: white;
        }

        .setting-group {
            margin-bottom: 1.2rem;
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

        .angle-control {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-top: 10px;
        }

        .angle-control input[type="number"] {
            width: 100px;
            text-align: center;
        }

        .preset-buttons {
            display: flex;
            gap: 10px;
            margin-top: 10px;
            flex-wrap: wrap;
        }

        .preset-btn {
            flex: 1;
            padding: 8px;
            background: white;
            border: 1px solid #fecaca;
            border-radius: 8px;
            cursor: pointer;
            text-align: center;
            transition: all 0.2s;
            font-size: 0.8rem;
        }

        .preset-btn:hover {
            border-color: #dc2626;
            background: #fee2e2;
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
            margin-top: 1.5rem;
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
            text-align: center;
        }

        .info-text {
            font-size: 0.85rem;
            color: #334155;
            margin-bottom: 10px;
            text-align: left;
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

        .add-more-btn {
            background: #fef2f2;
            border: 2px dashed #dc2626;
            padding: 0.8rem;
            border-radius: 1rem;
            text-align: center;
            color: #dc2626;
            font-weight: 600;
            cursor: pointer;
            margin-top: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all 0.2s;
        }

        .add-more-btn:hover {
            background: #fee2e2;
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

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .result-buttons {
            display: flex;
            gap: 1rem;
            justify-content: center;
            margin-top: 20px;
            flex-wrap: wrap;
        }
    </style>
<div class="card">
    <div class="headert">
        <h1><i class="fas fa-undo-alt"></i> Rotate PDF by Degree</h1>
        <p>Rotate PDF pages by any custom angle from 0° to 360° (including 45°, 15°, etc.)</p>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon"><i class="fas fa-file-pdf"></i></div>
                <h3>Drop PDF files here</h3>
                <p>Upload a PDF file to rotate pages by custom angle</p>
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
            </div>
            
            <div class="editor-layout">
                <div class="pages-section">
                    <div class="section-title"><i class="fas fa-images"></i> PDF Pages</div>
                    <div id="pageGrid" class="file-grid"></div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> Rotation Settings</div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-undo-alt"></i> Rotation Angle</label>
                        <div class="angle-control">
                            <input type="range" id="angleSlider" min="0" max="360" value="0" step="1">
                            <input type="number" id="angleInput" min="0" max="360" value="0" step="1">
                            <span>°</span>
                        </div>
                        <div class="preset-buttons">
                            <button class="preset-btn" data-angle="0">0°</button>
                            <button class="preset-btn" data-angle="15">15°</button>
                            <button class="preset-btn" data-angle="30">30°</button>
                            <button class="preset-btn" data-angle="45">45°</button>
                            <button class="preset-btn" data-angle="60">60°</button>
                            <button class="preset-btn" data-angle="90">90°</button>
                            <button class="preset-btn" data-angle="180">180°</button>
                            <button class="preset-btn" data-angle="270">270°</button>
                            <button class="preset-btn" data-angle="-90">-90°</button>
                        </div>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-layer-group"></i> Apply To</label>
                        <select id="applyToSelect">
                            <option value="all" selected>All Pages</option>
                            <option value="first">First Page Only</option>
                            <option value="except-first">All Pages Except First</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-chart-line"></i> Output Quality</label>
                        <select id="qualitySelect">
                            <option value="high" selected>High (Best Quality)</option>
                            <option value="medium">Medium (Balanced)</option>
                            <option value="low">Low (Smaller File)</option>
                        </select>
                    </div>

                    <button id="rotateBtn" class="btn-convert">
                        <i class="fas fa-undo-alt"></i> Rotate PDF
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-circle">
                            <svg width="60" height="60">
                                <circle class="bg" cx="30" cy="30" r="26" stroke="#fecaca" stroke-width="4" fill="none"/>
                                <circle class="fill" cx="30" cy="30" r="26" stroke="#dc2626" stroke-width="4" fill="none" stroke-dasharray="163.36" stroke-dashoffset="163.36"/>
                            </svg>
                            <div id="progressPercent" class="progress-text-circle">0%</div>
                        </div>
                        <div id="progressMsg" class="progress-text">Ready to rotate</div>
                    </div>
                </div>
            </div>
        </div>

        <div id="resultSection" class="converted-section">
            <div class="converted-header">
                <div class="converted-title">
                    <i class="fas fa-check-circle"></i> PDF Rotate by Custom Angel!
                </div>
            </div>
            <div id="resultContent" class="converted-grid"></div>
            <div class="result-buttons">
                <button id="downloadResultBtn" class="btn btn-secondary" style="background:#dc2626; color:white; border:none;">
                    <i class="fas fa-download"></i> Download
                </button>
                <button id="newDocumentResultBtn" class="btn btn-secondary">
                    <i class="fas fa-plus"></i> Rotate Another
                </button>
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <p id="loadingText">Loading PDF file...</p>
    </div>
</div>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/115.js');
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
$tool_slug = 'rotate-pdf';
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