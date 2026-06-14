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
  
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@latest/Sortable.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <style>
       
        .converter-container {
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
            background: #fef3c7;
            border-color: #d97706;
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

          .icon-box {
            background: transparent;
           margin-bottom:20px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }
        .upload-area h3 {
            font-size: 1.3rem;
            color: #1f2937;
            margin-bottom: 0.5rem;
        }
        .upload-area p {
            color: #6c757d;
            margin-bottom: 1.2rem;
        }
        .btn-upload {
            background: #dc2626;
            border: none;
            padding: 0.75rem 2rem;
            border-radius: 60px;
            font-size: 1rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 4px 8px rgba(14, 165, 233, 0.3);
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }
        .btn-upload:hover {
            background: #333;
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
            background: #fef3c7;
            padding: 6px 16px;
            border-radius: 30px;
            color: #d97706;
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
            flex: 1.2;
            min-width: 280px;
            background: #fefce8;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.3rem;
            color: #b45309;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #d97706;
            padding-left: 12px;
        }

        .file-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
            gap: 1rem;
            max-height: 550px;
            overflow-y: auto;
            padding: 0.5rem;
        }

        .file-card {
            background: white;
            border-radius: 1rem;
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            border: 1px solid #fde68a;
            cursor: grab;
            transition: all 0.2s;
        }

        .file-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
        }

        .file-preview {
            background: linear-gradient(135deg, #fefce8 0%, #fef3c7 100%);
            padding: 1rem;
            text-align: center;
            min-height: 120px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }

        .file-icon {
            font-size: 48px;
            color: #d97706;
            margin-bottom: 8px;
        }

        .file-name {
            font-weight: 600;
            font-size: 0.85rem;
            word-break: break-all;
            color: #78350f;
        }

        .file-meta {
            font-size: 0.7rem;
            color: #92400e;
            margin-top: 4px;
        }

        .file-actions {
            padding: 0.7rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #fffbeb;
            border-top: 1px solid #fde68a;
        }

        .status-badge {
            font-size: 0.7rem;
            padding: 3px 8px;
            border-radius: 20px;
            font-weight: 600;
        }

        .status-pending { background: #fef3c7; color: #d97706; }
        .status-success { background: #d1fae5; color: #059669; }
        .status-error { background: #fee2e2; color: #dc2626; }
        .status-extracting { background: #dbeafe; color: #2563eb; }

        .delete-file-btn {
            background: none;
            border: none;
            color: #9ca3af;
            cursor: pointer;
            font-size: 1rem;
            transition: color 0.2s;
        }
        .delete-file-btn:hover { color: #dc2626; }

        .stats-bar {
            background: #fef3c7;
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
            color: #92400e;
            font-weight: 500;
        }
        .stats-item i { margin-right: 6px; }

        .setting-group {
            margin-bottom: 1.2rem;
        }
        .setting-group label {
            font-weight: 600;
            display: block;
            margin-bottom: 0.5rem;
            color: #78350f;
            font-size: 0.85rem;
        }
        select, input {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #fde68a;
            background: white;
            font-size: 0.9rem;
        }
        input[type="range"] { padding: 0; cursor: pointer; }
        .range-value {
            display: inline-block;
            background: #d97706;
            color: white;
            padding: 2px 8px;
            border-radius: 20px;
            font-size: 0.7rem;
            margin-left: 10px;
        }

        .btn-convert {
            background: #d97706;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1rem;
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
        .btn-convert:hover:not(:disabled) { background: #b45309; transform: translateY(-2px); }
        .btn-convert:disabled { background: #fcd34d; cursor: not-allowed; }

        .btn-secondary {
            background: #fef3c7;
            color: #b45309;
            padding: 0.7rem 1.2rem;
            border: 1px solid #fde68a;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .btn-secondary:hover { background: #fde68a; transform: translateY(-2px); }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #fef3c7;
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
            background: #d97706;
            width: 0%;
            height: 100%;
            transition: width 0.3s ease;
        }
        .progress-msg { font-weight: 600; color: #92400e; font-size: 0.85rem; margin-top: 8px; }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #fef3c7;
            border-radius: 1rem;
        }
        .result-section.show { display: block; }
        .result-icon { font-size: 48px; color: #d97706; margin-bottom: 10px; }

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
            animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .hidden { display: none; }
        .footer {
            text-align: center;
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #fde68a;
            color: #94a3b8;
            font-size: 0.75rem;
        }
        .batch-actions { display: flex; gap: 10px; margin-bottom: 15px; flex-wrap: wrap; }

        .loading-overlay {
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            display: none;
        }
        .loading-overlay.show { display: flex; }
        .loading-card {
            background: white;
            padding: 30px;
            border-radius: 20px;
            text-align: center;
            min-width: 280px;
        }
        .loading-spinner {
            width: 50px; height: 50px;
            border: 4px solid #fef3c7;
            border-top-color: #d97706;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 780px) {
            .editor-layout { flex-direction: column; }
            .main-content { padding: 1.2rem; }
            .header h1 { font-size: 1.4rem; }
        }
    </style>
<div class="card">
    <div class="headert">
        <h1>CBZ to PDF Converter</h1>
        <p>Convert comic book archives to PDF • Supports CBZ (ZIP) and CBR (RAR) • Batch conversion</p>
        
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-archive" style="font-size: 36px; color: #d97706;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #d97706;"></i></div>
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #d97706;"></i></div>
                </div>
                <h3>Drop CBZ files here</h3>
                <p>Upload comic book archives (.cbz, .cbr) to convert to PDF</p>
                <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Select Comic Files</button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast Conversion</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Local Processing</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".cbz,.cbr,.zip,.rar" multiple style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-files"></i> <span id="fileCountDisplay">0</span> comics</span>
                <span class="stats-item"><i class="fas fa-arrows-alt"></i> Drag to reorder</span>
                <span class="stats-item"><i class="fas fa-image"></i> Page extraction</span>
            </div>
            <div class="batch-actions">
                <button id="clearAllBtn" class="btn-secondary"><i class="fas fa-trash-alt"></i> Clear All</button>
                <button id="addMoreFilesBtn" class="btn-secondary"><i class="fas fa-plus"></i> Add More</button>
            </div>
            <div id="editorLayout" class="editor-layout">
                <div class="files-section">
                    <div class="section-title"><i class="fas fa-list"></i> Comic Files</div>
                    <div id="filesGrid" class="file-grid"></div>
                </div>
                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> PDF Settings</div>
                    <div class="setting-group">
                        <label><i class="fas fa-compress"></i> Image Quality <span id="qualityVal" class="range-value">85</span></label>
                        <input type="range" id="imageQuality" min="50" max="100" value="85">
                    </div>
                    <div class="setting-group">
                        <label><i class="fas fa-arrows-alt"></i> Page Fit</label>
                        <select id="pageFit">
                            <option value="contain">Contain (Preserve aspect)</option>
                            <option value="cover">Cover (Fill page)</option>
                            <option value="original">Original Size</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label><i class="fas fa-file-alt"></i> Page Size</label>
                        <select id="pageSize">
                            <option value="a4">A4</option>
                            <option value="letter">Letter</option>
                            <option value="legal">Legal</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label><i class="fas fa-fill-drip"></i> Background</label>
                        <select id="bgColor">
                            <option value="#ffffff">White</option>
                            <option value="#f5f5dc">Cream (Comic Style)</option>
                        </select>
                    </div>
                    <button id="convertAllBtn" class="btn-convert"><i class="fas fa-file-pdf"></i> Convert All to PDF</button>
                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-bar-container"><div id="progressBar" class="progress-bar"></div></div>
                        <div id="progressMsg" class="progress-msg">Ready</div>
                    </div>
                </div>
            </div>
            <div id="resultSection" class="result-section">
                <div class="result-icon"><i class="fas fa-check-circle"></i></div>
                <div class="result-title">Conversion Complete!</div>
                <div class="result-message" id="resultMessage"></div>
                <div class="action-buttons">
                    <button id="downloadAllBtn" class="btn-upload"><i class="fas fa-download"></i> Download All (ZIP)</button>
                    <button id="convertAnotherBtn" class="btn-secondary"><i class="fas fa-plus"></i> Convert More</button>
                </div>
            </div>
            <div class="footer"><i class="fas fa-lock"></i> Your files are processed locally in your browser</div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card"><div class="loading-spinner"></div><div id="loadingText" class="loading-text">Processing comic files...</div></div>
</div>

 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/124.js');
echo $js_content;
?>
</script>
    </main> 
 <?php
// Get tool content from database
$tool_slug = 'cbz-to-pdf';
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


