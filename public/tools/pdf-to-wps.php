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
        <i class="fas fa-lock" style="font-size: 60px; color: #ef4444; margin-bottom: 20px;"></i>
        <h1>Pro Tool</h1>
        <p>This tool requires a <strong>Pro plan</strong>.</p>
        <p>Please <a href="/user/login.php">login</a> or <a href="/user/register.php">register</a> to access this tool.</p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">View Plans</a>
    </div>
    <?php
    include_once '../../includes/footer.php';
    exit;
}

// Check if user has Pro plan
$stmt = db()->prepare("SELECT p.slug FROM users u JOIN plans p ON u.plan_id = p.id WHERE u.id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user_plan = $stmt->fetch();

if ($user_plan['slug'] !== 'pro') {
    include_once '../../includes/header.php';
    ?>
    <div style="max-width: 600px; margin: 100px auto; background: white; border-radius: 20px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        <i class="fas fa-crown" style="font-size: 60px; color: #8b5cf6; margin-bottom: 20px;"></i>
        <h1>Pro Tool</h1>
        <p>This tool requires a <strong>Pro plan</strong>.</p>
        <p>Your current plan: <strong><?php echo ucfirst($user_plan['slug']); ?></strong></p>
        <a href="/user/upgrade.php" style="display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Upgrade to Pro</a>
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

    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@latest/Sortable.min.js"></script>
    <style>
       

        .converter-container {
            max-width: 1400px;
            width: 100%;
            background: white;
            border-radius: 2rem;
            box-shadow: 0 20px 40px rgba(220, 38, 38, 0.15);
            overflow: hidden;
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

        /* ── MAIN CONTENT ── */
        .main-content {
            padding: 2rem;
        }

        /* ── UPLOAD AREA ── */
        .upload-area {
            background: #fef2f2;
            border: 3px dashed #f87171;
            border-radius: 2rem;
            padding: 3.5rem 2rem;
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

        /* ── EDITOR LAYOUT ── */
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

        /* ── FILE GRID ── */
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
            box-shadow: 0 6px 12px rgba(0,0,0,0.08);
            overflow: hidden;
            border: 1px solid #fecaca;
            cursor: grab;
            position: relative;
            transition: all 0.2s;
        }

        .file-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.12);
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

        .delete-btn {
            position: absolute;
            top: 8px;
            right: 8px;
            background: #fee2e2;
            color: #dc2626;
            border: none;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
        }

        .delete-btn:hover {
            background: #dc2626;
            color: white;
        }

        .page-number {
            padding: 8px;
            text-align: center;
            font-size: 0.75rem;
            color: #334155;
            background: white;
        }

        /* ── SETTINGS ── */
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

        select, input[type="text"] {
            width: 100%;
            padding: 0.7rem;
            border-radius: 12px;
            border: 1px solid #fecaca;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
            outline: none;
            transition: border-color 0.2s;
        }

        select:focus, input[type="text"]:focus {
            border-color: #dc2626;
        }

        /* WPS format info box */
        .wps-info-box {
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 12px;
            padding: 12px 14px;
            margin-bottom: 1.2rem;
            font-size: 0.8rem;
            color: #7f1d1d;
            line-height: 1.6;
        }

        .wps-info-box strong {
            color: #dc2626;
            display: block;
            margin-bottom: 4px;
        }

        .wps-info-box ul {
            padding-left: 16px;
            margin-top: 4px;
        }

        /* ── CONVERT BUTTON ── */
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

        /* ── PROGRESS CIRCLE ── */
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

        .progress-circle .bg    { stroke: #fecaca; }
        .progress-circle .fill  {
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

        /* ── STATS BAR ── */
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

        .stats-item i { margin-right: 6px; }

        /* ── CONVERTED SECTION ── */
        .converted-section { margin-top: 1.5rem; }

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
            box-shadow: 0 6px 12px rgba(0,0,0,0.08);
            overflow: hidden;
            border: 1px solid #fecaca;
            transition: all 0.2s;
        }

        .converted-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.12);
        }

        /* WPS file icon display */
        .wps-file-display {
            background: #fef2f2;
            padding: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            min-height: 140px;
        }

        .wps-icon-large {
            width: 70px;
            height: 80px;
            background: #dc2626;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            box-shadow: 0 4px 12px rgba(220,38,38,0.3);
        }

        .wps-icon-large::before {
            content: '';
            position: absolute;
            top: 0; right: 0;
            width: 18px; height: 18px;
            background: #fca5a5;
            clip-path: polygon(100% 0, 0 0, 100% 100%);
        }

        .wps-icon-large span {
            font-size: 0.65rem;
            font-weight: 900;
            color: white;
            letter-spacing: 1px;
            text-transform: uppercase;
        }

        .wps-page-info {
            font-size: 0.75rem;
            color: #dc2626;
            font-weight: 600;
        }

        /* page thumbnail overlay */
        .thumb-overlay {
            position: relative;
            width: 100%;
            max-height: 160px;
            overflow: hidden;
            background: #fef2f2;
        }

        .thumb-overlay img {
            width: 100%;
            object-fit: cover;
            opacity: 0.6;
        }

        .thumb-overlay-label {
            position: absolute;
            bottom: 0;
            left: 0; right: 0;
            background: rgba(220,38,38,0.85);
            color: white;
            font-size: 0.7rem;
            font-weight: 600;
            padding: 4px 8px;
            text-align: center;
        }

        .download-icon {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #dc2626;
            color: white;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 0.75rem;
            cursor: pointer;
            transition: all 0.2s;
            margin: 8px auto 10px;
            width: fit-content;
            border: none;
            font-weight: 600;
        }

        .download-icon:hover { background: #b91c1c; transform: scale(1.04); }

        /* ── TOAST ── */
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
        }

        @keyframes slideIn {
            from { opacity:0; transform: translateX(100px); }
            to   { opacity:1; transform: translateX(0); }
        }

        /* ── LOADING OVERLAY ── */
        .loading-overlay {
            position: fixed;
            top:0; left:0;
            width:100%; height:100%;
            background: rgba(0,0,0,0.5);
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
            min-width: 260px;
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

        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── HIDDEN / RESPONSIVE ── */
        .hidden { display: none; }

        @media (max-width: 780px) {
            .editor-layout { flex-direction: column; }
            .main-content  { padding: 1.2rem; }
            .header h1     { font-size: 1.4rem; }
            .converted-header { flex-direction: column; align-items: flex-start; }
            .action-buttons   { width: 100%; justify-content: flex-start; }
            .converted-grid   { grid-template-columns: 1fr; }
        }
    </style>

<div class="converter-container">

    <!-- ══ HEADER ══════════════════════════════════════════════════════ -->
    <div class="headert">
        <h1>
            <i class="fas fa-file-pdf"></i>
            PDF to WPS Converter
            <i class="fas fa-file-word" style="color:#ffb3b3"></i>
        </h1>
        <p>Convert PDF documents to WPS Writer (.wps) format • Preserves text, images &amp; layout</p>
        <div class="format-badges">
            <span class="format-badge">PDF → WPS</span>
            <span class="format-badge">Text Extracted</span>
            <span class="format-badge">Batch Convert</span>
            <span class="format-badge">Free Tool</span>
            <span class="format-badge">No Upload</span>
        </div>
    </div>

    <!-- ══ MAIN CONTENT ═══════════════════════════════════════════════ -->
    <div class="main-content">

        <!-- UPLOAD SECTION -->
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box">
                        <i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i>
                    </div>
                    <div class="icon-box">
                        <i class="fas fa-arrow-right" style="font-size:24px;color:#dc2626"></i>
                    </div>
                    <div class="icon-box">
                        <i class="fas fa-file-word" style="font-size:36px;color:#dc2626"></i>
                    </div>
                </div>
                <h3 style="color:#dc2626;font-size:1.4rem;margin-bottom:8px">Drop PDF files here</h3>
                <p style="color:#7f1d1d;font-size:0.9rem;margin-bottom:4px">Supports .pdf files • Pages converted to WPS with extracted text &amp; images</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-bolt"></i> Fast</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                    <div class="badge-item"><i class="fas fa-desktop"></i> Client-Side</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display:none">
            </div>
        </div>

        <!-- EDITOR PANEL (shown after upload) -->
        <div id="editorPanel" class="hidden">
            <div class="stats-bar" id="statsBar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
                <span class="stats-item"><i class="fas fa-file-word"></i> WPS format selected</span>
            </div>

            <div class="editor-layout">

                <!-- LEFT: PAGE PREVIEWS -->
                <div class="files-section">
                    <div class="section-title">
                        <i class="fas fa-images"></i> PDF Pages (Drag to reorder)
                    </div>
                    <div id="pageGrid" class="file-grid"></div>
                </div>

                <!-- RIGHT: SETTINGS -->
                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> WPS Settings</div>

                    <!-- What is WPS info -->
                    <div class="wps-info-box">
                        <strong><i class="fas fa-info-circle"></i> About WPS Format</strong>
                        WPS is the native format for Kingsoft WPS Office Writer — widely used in Asia and as a lightweight MS Word alternative. The converted file contains:
                        <ul>
                            <li>Full extracted text per page</li>
                            <li>Page images embedded as references</li>
                            <li>Document metadata</li>
                        </ul>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-text-height"></i> Text Extraction</label>
                        <select id="textExtractMode">
                            <option value="full" selected>Full text extraction (best)</option>
                            <option value="lines">Line-by-line layout</option>
                            <option value="none">Image only (no text)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-expand"></i> Image Scale</label>
                        <select id="scaleSelect">
                            <option value="1">Original (1×)</option>
                            <option value="1.5">Medium (1.5×)</option>
                            <option value="2" selected>High (2×)</option>
                            <option value="3">Ultra (3×)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-image"></i> Image Quality</label>
                        <select id="qualitySelect">
                            <option value="0.95">High (95%)</option>
                            <option value="0.85" selected>Good (85%)</option>
                            <option value="0.75">Standard (75%)</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-file-alt"></i> Output Mode</label>
                        <select id="outputMode">
                            <option value="one_per_page" selected>One WPS file per page</option>
                            <option value="combined">Combined single WPS file</option>
                        </select>
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-tag"></i> Document Title (optional)</label>
                        <input type="text" id="docTitle" placeholder="Leave blank to use filename">
                    </div>

                    <div class="setting-group">
                        <label><i class="fas fa-user"></i> Author (optional)</label>
                        <input type="text" id="docAuthor" placeholder="e.g. John Doe">
                    </div>

                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-file-word"></i> Convert to WPS
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div class="progress-circle">
                            <svg width="60" height="60">
                                <circle class="bg"   cx="30" cy="30" r="26" stroke="#fecaca" stroke-width="4" fill="none"/>
                                <circle class="fill" cx="30" cy="30" r="26" stroke="#dc2626" stroke-width="4" fill="none"
                                        stroke-dasharray="163.36" stroke-dashoffset="163.36"/>
                            </svg>
                            <div id="progressPercent" class="progress-text-circle">0%</div>
                        </div>
                        <div id="progressMsg" class="progress-text">Ready to convert</div>
                    </div>
                </div>
            </div>

            <!-- CONVERTED RESULTS -->
            <div id="convertedSection" class="hidden converted-section">
                <div class="converted-header">
                    <div class="converted-title">
                        <i class="fas fa-check-circle"></i> Converted WPS Files
                    </div>
                    <div class="action-buttons">
                        <button id="downloadAllBtn" class="btn-secondary" style="background:#dc2626;color:white;border:none;">
                            <i class="fas fa-download"></i> Download All (.zip)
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

<!-- LOADING OVERLAY -->
<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <p id="loadingText">Loading PDF file...</p>
    </div>
</div>

<!-- ══════════════════════════════════════════════════════════════════
     JAVASCRIPT
═══════════════════════════════════════════════════════════════════ -->
  <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/wps.js');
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
$tool_slug = 'pdf-to-wps';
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