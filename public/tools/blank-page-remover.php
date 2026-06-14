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
            background: #fff0ef;
            border-color: #dc2626;
            transform: scale(0.98);
        }

        .upload-icon-wrapper {
            margin-bottom: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 20px;
            flex-wrap: wrap;
        }

       
        .btn-upload {
            background: #dc2626;
            border: none;
            padding: 0.85rem 2.2rem;
            border-radius: 60px;
            font-size: 1rem;
            font-weight: 700;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            margin-top: 15px;
            box-shadow: 0 6px 14px rgba(220,38,38,0.25);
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
            background: #fff0ef;
            padding: 6px 18px;
            border-radius: 30px;
            color: #b91c1c;
            font-size: 0.8rem;
            font-weight: 600;
        }

        .editor-layout {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            margin-top: 1rem;
        }

        .info-section {
            flex: 2;
            min-width: 300px;
        }

        .settings-section {
            flex: 1.3;
            min-width: 280px;
            background: #fefaf8;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
            border: 1px solid #fee2e2;
        }

        .section-title {
            font-weight: 800;
            font-size: 1.35rem;
            color: #b91c1c;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #dc2626;
            padding-left: 14px;
        }

        .page-list-container {
            background: #fff0ef;
            border-radius: 1.25rem;
            padding: 1.2rem;
            margin-bottom: 1rem;
            border: 1px solid #fecaca;
            max-height: 320px;
            overflow-y: auto;
        }

        .page-check-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 12px;
            margin-bottom: 8px;
            background: white;
            border-radius: 16px;
            border: 1px solid #fee2e2;
            transition: all 0.2s;
        }

        .page-check-item:hover {
            border-color: #dc2626;
            transform: translateX(3px);
        }

        .page-check-item input {
            width: 20px;
            height: 20px;
            cursor: pointer;
            accent-color: #dc2626;
        }

        .page-number {
            font-weight: 700;
            min-width: 60px;
            color: #1f2937;
        }

        .page-status {
            font-size: 0.75rem;
            padding: 3px 10px;
            border-radius: 30px;
            background: #fef2f2;
            color: #b91c1c;
            font-weight: 600;
        }

        .page-status.keep {
            background: #dcfce7;
            color: #166534;
        }

        .page-status.remove {
            background: #fee2e2;
            color: #b91c1c;
        }

        .stats-bar {
            background: #fef2f2;
            padding: 12px 20px;
            border-radius: 60px;
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            border: 1px solid #fecaca;
        }

        .stats-item {
            font-size: 0.85rem;
            color: #b91c1c;
            font-weight: 600;
        }

        .stats-item i {
            margin-right: 8px;
            color: #dc2626;
        }

        .setting-group {
            margin-bottom: 1.2rem;
        }

        .setting-group label {
            font-weight: 700;
            display: block;
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-size: 0.85rem;
        }

        .sensitivity-slider {
            width: 100%;
            margin: 10px 0;
        }

        input[type="range"] {
            width: 100%;
            accent-color: #dc2626;
        }

        .btn-convert {
            background: #dc2626;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1.1rem;
            font-weight: 800;
            color: white;
            margin-top: 1rem;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            box-shadow: 0 8px 18px rgba(220,38,38,0.3);
        }

        .btn-convert:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-convert:disabled {
            background: #f9a8a8;
            cursor: not-allowed;
        }

        .btn-secondary-sm {
            background: #fff0ef;
            color: #b91c1c;
            border: 1px solid #fecaca;
            padding: 0.5rem 1rem;
            border-radius: 40px;
            font-size: 0.75rem;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-secondary-sm:hover {
            background: #fee2e2;
            transform: translateY(-1px);
        }

        .progress-wrapper {
            margin-top: 1.8rem;
            background: #fff2f0;
            border-radius: 1.5rem;
            padding: 1.2rem;
            text-align: center;
            border: 1px solid #fecaca;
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
            stroke: #fee2e2;
        }

        .progress-circle .fill {
            stroke: #dc2626;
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
            color: #b91c1c;
        }

        .progress-msg {
            margin-top: 10px;
            font-weight: 700;
            color: #b91c1c;
            font-size: 0.85rem;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1.5rem;
            padding: 1.5rem;
            background: #f0fdf4;
            border-radius: 1.5rem;
            border-left: 6px solid #10b981;
        }

        .result-section.show {
            display: block;
        }

        .result-icon {
            font-size: 52px;
            color: #10b981;
            margin-bottom: 12px;
        }

        .result-title {
            font-size: 1.2rem;
            font-weight: 800;
            color: #047857;
        }

        .result-message {
            font-size: 0.9rem;
            color: #1e293b;
            margin: 10px 0;
        }

        .action-buttons {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
            flex-wrap: wrap;
            justify-content: center;
        }

        .btn-download {
            background: #dc2626;
            border: none;
            padding: 0.75rem 1.8rem;
            border-radius: 50px;
            font-size: 0.9rem;
            font-weight: 700;
            color: white;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 4px 12px rgba(220,38,38,0.3);
        }

        .btn-download:hover {
            background: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-secondary {
            background: #fff0ef;
            color: #b91c1c;
            padding: 0.7rem 1.3rem;
            border: 1px solid #fecaca;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 700;
            cursor: pointer;
        }

        .btn-secondary:hover {
            background: #fee2e2;
            transform: translateY(-2px);
        }

        .toast-message {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1f2937;
            color: white;
            padding: 12px 26px;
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

        .hidden { display: none; }
        .footer {
            text-align: center;
            margin-top: 2rem;
            padding-top: 1rem;
            border-top: 1px solid #f0e2df;
            color: #94a3b8;
            font-size: 0.75rem;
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
            backdrop-filter: blur(3px);
        }

        .loading-overlay.show { display: flex; }
        .loading-card {
            background: white;
            padding: 32px;
            border-radius: 32px;
            text-align: center;
        }
        .loading-spinner {
            width: 52px;
            height: 52px;
            border: 4px solid #fee2e2;
            border-top-color: #dc2626;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 18px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .loading-text { font-weight: 700; color: #b91c1c; }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-trash-alt"></i> PDF Blank Page Remover</h1>
        <p>Intelligently detect & remove empty pages • Optimize your documents</p>
        
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #dc2626;"></i></div>
                    <div class="icon-box"><i class="fas fa-broom" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop PDF file here</h3>
                <p>Remove blank, empty or near-empty pages instantly</p>
                <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF</button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-chart-line"></i> Reduce File Size</div>
                    <div class="badge-item"><i class="fas fa-eye"></i> Visual Preview</div>
                    <div class="badge-item"><i class="fas fa-hand-pointer"></i> Keep/Remove Toggle</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> total pages</span>
                <span class="stats-item"><i class="fas fa-ban"></i> <span id="blankCountDisplay">0</span> blanks detected</span>
            </div>
            
            <div id="editorLayout" class="editor-layout">
                <div class="info-section">
                    <div class="section-title"><i class="fas fa-list-ul"></i> Pages & Detection</div>
                    <div class="page-list-container" id="pageListContainer">
                        <div style="text-align:center; padding:20px;">Loading pages...</div>
                    </div>
                    <div class="timestamp-info" style="margin-top: 12px;">
                        <div class="timestamp-label"><i class="fas fa-info-circle"></i> How blank detection works</div>
                        <div class="timestamp-value" style="font-size:0.8rem;">Analyzes pixel density & white space. Pages with &lt;1% content are flagged as blank. Adjust sensitivity slider to control strictness.</div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> Detection Settings</div>
                    <div class="setting-group">
                        <label><i class="fas fa-tachometer-alt"></i> Sensitivity: <span id="sensitivityValue">0.5%</span></label>
                        <input type="range" id="sensitivitySlider" min="0.1" max="2.0" step="0.05" value="0.5">
                        <div class="tsa-server"><i class="fas fa-lightbulb"></i> Lower = stricter (detect more blanks) | Higher = keep almost-empty pages</div>
                    </div>
                    <div class="setting-group">
                        <label><i class="fas fa-mouse-pointer"></i> Quick Actions</label>
                        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                            <button id="selectAllBlanksBtn" class="btn-secondary-sm"><i class="fas fa-check-square"></i> Select All Blanks</button>
                            <button id="deselectAllBtn" class="btn-secondary-sm"><i class="fas fa-square"></i> Deselect All</button>
                            <button id="invertSelectionBtn" class="btn-secondary-sm"><i class="fas fa-exchange-alt"></i> Invert</button>
                        </div>
                    </div>
                    <div class="preview-box">
                        <div style="font-weight:800; margin-bottom:6px;"><i class="fas fa-chart-simple"></i> Before / After</div>
                        <div style="font-size:0.7rem;">Pages checked as <span style="color:#b91c1c; font-weight:bold;">✖ "Remove"</span> will be excluded from final PDF.</div>
                    </div>
                    <button id="processBtn" class="btn-convert"><i class="fas fa-scissors"></i> Remove</button>
                </div>
            </div>

            <div id="progressArea" class="progress-wrapper hidden">
                <div class="progress-circle"><svg width="80" height="80"><circle class="bg" cx="40" cy="40" r="36"/><circle class="fill" cx="40" cy="40" r="36"/></svg><div id="progressPercent" class="progress-text-circle">0%</div></div>
                <div id="progressMsg" class="progress-msg">Processing pages...</div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon"><i class="fas fa-file-export"></i></div>
                <div class="result-title">Blank Pages Removed Successfully!</div>
                <div class="result-message" id="resultMessage"></div>
                <div class="action-buttons">
                    <button id="downloadBtn" class="btn-download"><i class="fas fa-download"></i> Download Clean PDF</button>
                    <button id="newDocumentBtn" class="btn-secondary"><i class="fas fa-plus-circle"></i> Process Another PDF</button>
                </div>
            </div>
           
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay"><div class="loading-card"><div class="loading-spinner"></div><div id="loadingText" class="loading-text">Loading PDF...</div></div></div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/143.js');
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
$tool_slug = 'blank-page-remover';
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