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
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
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
            background: #e1bee7;
            border-color: #6a1b9a;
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
            background: #4a0072;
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
            background: #e1bee7;
            padding: 6px 16px;
            border-radius: 30px;
            color: #6a1b9a;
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
            background: #f3e5f5;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #6a1b9a;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #6a1b9a;
            padding-left: 12px;
        }

        .page-preview-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
            gap: 1rem;
            max-height: 500px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .page-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #e1bee7;
            text-align: center;
            transition: all 0.2s;
        }

        .page-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(106, 27, 154, 0.12);
        }

        .page-number-preview {
            background: #6a1b9a;
            color: white;
            padding: 8px;
            font-size: 0.75rem;
            font-weight: 600;
            text-align: center;
        }

        .page-thumb {
            height: 100px;
            background: #f3e5f5;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.7rem;
            color: #6a1b9a;
        }

        .stats-bar {
            background: #f3e5f5;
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
            color: #4a0072;
            font-weight: 500;
        }

        .stats-item i {
            margin-right: 6px;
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

        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #ce93d8;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        input[type="number"] {
            cursor: text;
        }

        .range-value {
            display: inline-block;
            background: #6a1b9a;
            color: white;
            padding: 2px 8px;
            border-radius: 20px;
            font-size: 0.7rem;
            margin-left: 10px;
        }

        .btn-convert {
            background: #6a1b9a;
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
            background: #4a0072;
            transform: translateY(-2px);
        }

        .btn-convert:disabled {
            background: #ce93d8;
            cursor: not-allowed;
        }

        .preview-box {
            background: white;
            border: 2px solid #ce93d8;
            border-radius: 12px;
            padding: 15px;
            margin-bottom: 15px;
            text-align: center;
        }

        .label-preview {
            font-size: 1.2rem;
            font-weight: bold;
            color: #6a1b9a;
            padding: 10px;
            background: #f3e5f5;
            border-radius: 8px;
            font-family: monospace;
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #f3e5f5;
            border-radius: 1rem;
            padding: 1rem;
            text-align: center;
            display: none;
        }

        .progress-wrapper.show {
            display: block;
        }

        .progress-circle {
            width: 80px;
            height: 80px;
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
            stroke: #ce93d8;
        }

        .progress-circle .fill {
            stroke: #6a1b9a;
            stroke-dasharray: 226.19;
            stroke-dashoffset: 226.19;
            transition: stroke-dashoffset 0.3s ease;
        }

        .progress-text-circle {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 0.9rem;
            font-weight: bold;
            color: #6a1b9a;
        }

        .progress-msg {
            margin-top: 10px;
            font-weight: 600;
            color: #4a0072;
            text-align: center;
            font-size: 0.85rem;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #f3e5f5;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .result-icon {
            font-size: 48px;
            color: #6a1b9a;
            margin-bottom: 10px;
        }

        .result-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: #4a0072;
            margin-bottom: 5px;
        }

        .result-message {
            font-size: 0.85rem;
            color: #1e293b;
        }

        .btn-download {
            background: #6a1b9a;
            border: none;
            padding: 0.7rem 1.5rem;
            border-radius: 50px;
            font-size: 0.9rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-download:hover {
            background: #4a0072;
            transform: translateY(-2px);
        }

        .btn-secondary {
            background: white;
            color: #6a1b9a;
            padding: 0.7rem 1.2rem;
            border: 1px solid #ce93d8;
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
            background: #f3e5f5;
            transform: translateY(-2px);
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

        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #f3e5f5;
            border-top-color: #6a1b9a;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .loading-text {
            font-weight: 600;
            color: #6a1b9a;
            margin-top: 10px;
        }

        .label-sample {
            font-family: monospace;
            font-size: 0.9rem;
            margin-top: 5px;
        }

        @media (max-width: 780px) {
            .editor-layout {
                flex-direction: column;
            }
            
            .headert h1 {
                font-size: 1.4rem;
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1>PDF Page Labels</h1>
        <p>Apply Roman numerals, custom prefixes, and starting numbers to PDF pages</p>
        
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #6a1b9a;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #6a1b9a;"></i></div>
                    <div class="icon-box"><i class="fas fa-sort-numeric-down" style="font-size: 36px; color: #6a1b9a;"></i></div>
                </div>
                <h3>Drop PDF file here</h3>
                <p>Upload a PDF to add custom page labels (Roman numerals, prefixes, etc.)</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-roman-numeral"></i> Roman Support</div>
                    <div class="badge-item"><i class="fas fa-prefix"></i> Custom Prefix/Suffix</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
                <span class="stats-item"><i class="fas fa-tag"></i> Labels will be applied as text overlay</span>
            </div>
            
            <div id="editorLayout" class="editor-layout">
                <div class="pages-section">
                    <div class="section-title"><i class="fas fa-images"></i> Page Preview with Labels</div>
                    <div id="pagePreviewGrid" class="page-preview-grid"></div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> Label Settings</div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-chart-simple"></i> Numbering Style</label>
                        <select id="numberingStyle">
                            <option value="arabic">Arabic (1, 2, 3...)</option>
                            <option value="roman-lower">Roman Lowercase (i, ii, iii...)</option>
                            <option value="roman-upper">Roman Uppercase (I, II, III...)</option>
                            <option value="alpha-lower">Alphabet Lowercase (a, b, c...)</option>
                            <option value="alpha-upper">Alphabet Uppercase (A, B, C...)</option>
                        </select>
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-i-cursor"></i> Prefix (before number)</label>
                        <input type="text" id="labelPrefix" placeholder="e.g., Chapter " value="">
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-i-cursor"></i> Suffix (after number)</label>
                        <input type="text" id="labelSuffix" placeholder="e.g.,  - Page" value="">
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-play-circle"></i> Start From Page</label>
                        <input type="number" id="startPageNum" min="1" value="1">
                        <small style="font-size: 0.65rem; color: #6a1b9a;">Apply labels starting from this page number</small>
                    </div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-sort-numeric-up"></i> Starting Number/Value</label>
                        <input type="number" id="startCounter" min="1" value="1">
                        <small style="font-size: 0.65rem; color: #6a1b9a;">First label value (e.g., start at 5 or i = 1)</small>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-align-center"></i> Label Position</label>
                        <select id="labelPosition">
                            <option value="top-left">Top-Left Corner</option>
                            <option value="top-center">Top-Center</option>
                            <option value="bottom-left">Bottom-Left</option>
                            <option value="bottom-center" selected>Bottom-Center</option>
                            <option value="bottom-right">Bottom-Right</option>
                        </select>
                    </div>

                    <div class="preview-box">
                        <div style="margin-bottom: 8px; font-size: 0.8rem; font-weight: 600;">Sample Label Preview:</div>
                        <div id="sampleLabel" class="label-preview">Page 1</div>
                        <div class="label-sample" style="font-size: 0.7rem;">Applied as text overlay on each page</div>
                    </div>
                    
                    <button id="applyLabelsBtn" class="btn-convert">
                        <i class="fas fa-tag"></i> Apply Labels & Generate PDF
                    </button>
                </div>
            </div>

            <div id="progressArea" class="progress-wrapper">
                <div class="progress-circle">
                    <svg width="80" height="80">
                        <circle class="bg" cx="40" cy="40" r="36" stroke="#ce93d8" stroke-width="4" fill="none"/>
                        <circle class="fill" cx="40" cy="40" r="36" stroke="#6a1b9a" stroke-width="4" fill="none" stroke-dasharray="226.19" stroke-dashoffset="226.19"/>
                    </svg>
                    <div id="progressPercent" class="progress-text-circle">0%</div>
                </div>
                <div id="progressMsg" class="progress-msg">Applying labels to pages...</div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="result-title">Labels Applied Successfully!</div>
                <div class="result-message" id="resultMessage">Your PDF now has custom page labels</div>
                <div class="action-buttons">
                    <button id="downloadBtn" class="btn-download">
                        <i class="fas fa-download"></i> Download Labeled PDF
                    </button>
                    <button id="processAnotherBtn" class="btn-secondary">
                        <i class="fas fa-plus"></i> Process Another PDF
                    </button>
                </div>
            </div>

            
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <div id="loadingText" class="loading-text">Loading PDF...</div>
    </div>
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/125.js');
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
$tool_slug = 'add-page-labels-to-pdf';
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