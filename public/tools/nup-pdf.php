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
        

        .containert {
            max-width: 90%;
            margin: 0 auto;
        }

       
.headert p {
           text-align:center;
            color:#fff;
        }
        .badges {
            display: flex;
            justify-content: center;
            gap: 12px;
            margin-top: 1rem;
            flex-wrap: wrap;
        }

        .badge {
            background: rgba(255,255,255,0.2);
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.75rem;
        }

        .main-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
            margin:33px auto;
        }

        @media (max-width: 900px) {
            .main-grid {
                grid-template-columns: 1fr;
            }
        }

        .card {
            background: white;
            border-radius: 1.5rem;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0,0,0,0.2);
        }

        .card-header {
            background: #f8fafc;
            padding: 1rem 1.5rem;
            border-bottom: 2px solid #e2e8f0;
            font-weight: 600;
            font-size: 1rem;
            display: flex;
            align-items: center;
            gap: 10px;
            color: #1e293b;
        }

        .card-body {
            padding: 1.5rem;
        }

        .drop-zone {
            border: 3px dashed #cbd5e1;
            border-radius: 1rem;
            padding: 2rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            background: #f8fafc;
        }

        .drop-zone.drag-over {
            border-color: #3b82f6;
            background: #eff6ff;
        }

        .drop-icon {
            font-size: 2.5rem;
            color: #3b82f6;
            margin-bottom: 0.8rem;
        }

        .btn-primary {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            border: none;
            padding: 0.6rem 1.2rem;
            border-radius: 50px;
            font-size: 0.85rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: transform 0.2s;
        }

        .btn-primary:hover:not(:disabled) {
            transform: translateY(-2px);
        }

        .btn-primary:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        .btn-secondary {
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            padding: 0.5rem 1rem;
            border-radius: 50px;
            font-size: 0.8rem;
            font-weight: 500;
            color: #475569;
            cursor: pointer;
        }

        .setting-group {
            margin-bottom: 1rem;
        }

        .setting-group label {
            display: block;
            font-weight: 600;
            margin-bottom: 0.4rem;
            color: #1e293b;
            font-size: 0.8rem;
        }

        select, input {
            width: 100%;
            padding: 0.6rem;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            background: white;
            font-size: 0.85rem;
        }

        .layout-presets {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 8px;
            margin-top: 8px;
        }

        .preset-btn {
            padding: 8px;
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            text-align: center;
            cursor: pointer;
            transition: all 0.2s;
            font-size: 0.75rem;
            font-weight: 500;
        }

        .preset-btn:hover {
            background: #e0e7ff;
            border-color: #3b82f6;
        }

        .preset-btn.active {
            background: #3b82f6;
            color: white;
            border-color: #3b82f6;
        }

        .preview-container {
            background: #f8fafc;
            border-radius: 1rem;
            padding: 1rem;
            margin-top: 1rem;
            text-align: center;
        }

        .preview-grid {
            display: grid;
            gap: 2px;
            background: #e2e8f0;
            padding: 2px;
            border-radius: 8px;
            margin-top: 8px;
        }

        .preview-cell {
            background: white;
            aspect-ratio: 0.77;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 4px;
            font-size: 0.7rem;
            color: #64748b;
        }

        .file-list {
            max-height: 200px;
            overflow-y: auto;
            margin-top: 1rem;
        }

        .file-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 12px;
            background: #f8fafc;
            border-radius: 10px;
            margin-bottom: 6px;
            border: 1px solid #e2e8f0;
        }

        .file-name {
            font-size: 0.8rem;
            font-weight: 500;
        }

        .file-size {
            font-size: 0.65rem;
            color: #64748b;
        }

        .progress-container {
            background: white;
            border-radius: 1rem;
            padding: 1rem;
            margin-top: 1rem;
            display: none;
        }

        .progress-container.show {
            display: block;
        }

        .progress-bar {
            height: 8px;
            background: #e2e8f0;
            border-radius: 4px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            width: 0%;
            transition: width 0.3s;
        }

        .result-section {
            display: none;
            text-align: center;
            margin-top: 1rem;
            padding: 1rem;
            background: #f0fdf4;
            border-radius: 1rem;
        }

        .result-section.show {
            display: block;
        }

        .toast {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #1e293b;
            color: white;
            padding: 10px 20px;
            border-radius: 50px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            font-size: 0.85rem;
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

        .footer {
            text-align: center;
            margin-top: 2rem;
            color: rgba(255,255,255,0.6);
            font-size: 0.7rem;
        }

        .info-box {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 10px;
            margin-top: 1rem;
            border-radius: 8px;
            font-size: 0.75rem;
            color: #92400e;
        }

        .selected-info {
            margin-top: 0.8rem;
            padding: 0.5rem;
            background: #e0e7ff;
            border-radius: 8px;
            font-size: 0.8rem;
        }

        @media (max-width: 600px) {
            .card-body { padding: 1rem; }
            .layout-presets { grid-template-columns: repeat(2, 1fr); }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-th-large"></i> PDF N-Up Tool</h1>
        <p>Arrange multiple PDF pages onto a single sheet - Print multiple pages per page</p>
        
    </div>

    <div class="main-grid">
        <!-- PDF Upload -->
        <div class="card">
            <div class="card-header">
                <i class="fas fa-file-pdf"></i> PDF Document
            </div>
            <div class="card-body">
                <div id="pdfDropZone" class="drop-zone">
                    <div class="drop-icon"><i class="fas fa-file-pdf"></i></div>
                    <h3>Drop PDF here</h3>
                    <p>or click to browse</p>
                    <button id="selectPdfBtn" class="btn-primary" style="margin-top: 10px;">Choose PDF</button>
                    <input type="file" id="pdfInput" accept=".pdf" style="display: none;">
                </div>
                <div id="pdfSelected" class="selected-info hidden">
                    <i class="fas fa-check-circle" style="color: #059669;"></i>
                    <strong id="pdfName"></strong>
                    <span id="pdfSize" style="font-size: 0.7rem; color: #64748b;"></span>
                    <div id="pageInfo" style="font-size: 0.7rem; color: #3b82f6; margin-top: 5px;"></div>
                </div>
            </div>
        </div>

        <!-- Layout Settings -->
        <div class="card">
            <div class="card-header">
                <i class="fas fa-th"></i> Layout Settings
            </div>
            <div class="card-body">
                <div class="setting-group">
                    <label><i class="fas fa-grid"></i> N-Up Layout</label>
                    <div class="layout-presets">
                        <div class="preset-btn" data-cols="1" data-rows="1">1x1 (Normal)</div>
                        <div class="preset-btn" data-cols="2" data-rows="2">2x2 (4 pages)</div>
                        <div class="preset-btn" data-cols="3" data-rows="3">3x3 (9 pages)</div>
                        <div class="preset-btn" data-cols="4" data-rows="4">4x4 (16 pages)</div>
                        <div class="preset-btn" data-cols="2" data-rows="1">2x1 (2 pages)</div>
                        <div class="preset-btn" data-cols="1" data-rows="2">1x2 (2 pages)</div>
                        <div class="preset-btn" data-cols="2" data-rows="3">2x3 (6 pages)</div>
                        <div class="preset-btn" data-cols="3" data-rows="2">3x2 (6 pages)</div>
                    </div>
                </div>

                <div class="setting-group">
                    <label><i class="fas fa-sliders-h"></i> Custom Columns</label>
                    <input type="number" id="customCols" min="1" max="8" value="2" step="1">
                </div>

                <div class="setting-group">
                    <label><i class="fas fa-sliders-h"></i> Custom Rows</label>
                    <input type="number" id="customRows" min="1" max="8" value="2" step="1">
                </div>

                <div class="setting-group">
                    <label><i class="fas fa-margin"></i> Page Margin (mm)</label>
                    <input type="number" id="pageMargin" min="0" max="20" value="5" step="1">
                </div>

                <div class="setting-group">
                    <label><i class="fas fa-border-all"></i> Border</label>
                    <select id="showBorder">
                        <option value="true">Show page borders</option>
                        <option value="false">Hide borders</option>
                    </select>
                </div>

                <div class="setting-group">
                    <label><i class="fas fa-sort-numeric-down"></i> Page Order</label>
                    <select id="pageOrder">
                        <option value="row-major">Row-major (Left to Right, Top to Bottom)</option>
                        <option value="col-major">Column-major (Top to Bottom, Left to Right)</option>
                    </select>
                </div>

                <div class="preview-container">
                    <label><i class="fas fa-eye"></i> Layout Preview</label>
                    <div id="previewGrid" class="preview-grid" style="grid-template-columns: repeat(2, 1fr);">
                        <div class="preview-cell">Page 1</div>
                        <div class="preview-cell">Page 2</div>
                        <div class="preview-cell">Page 3</div>
                        <div class="preview-cell">Page 4</div>
                    </div>
                    <div style="font-size: 0.7rem; margin-top: 8px;">Preview of how pages will be arranged</div>
                </div>
            </div>
        </div>
    </div>

    <div style="display: flex; justify-content: center; gap: 1rem; margin: 1.5rem 0;">
        <button id="processBtn" class="btn-primary" style="padding: 0.8rem 2rem; font-size: 1rem;" disabled>
            <i class="fas fa-magic"></i> Create N-Up PDF
        </button>
        <button id="resetBtn" class="btn-secondary" style="padding: 0.8rem 1.5rem;">
            <i class="fas fa-refresh"></i> Reset
        </button>
    </div>

    <div id="progressContainer" class="progress-container">
        <div class="progress-bar">
            <div id="progressFill" class="progress-fill"></div>
        </div>
        <div id="progressText" style="text-align: center; font-size: 0.8rem; margin-top: 8px;">Processing...</div>
    </div>

    <div id="resultSection" class="result-section">
        <div class="result-icon">
            <i class="fas fa-check-circle" style="font-size: 48px; color: #059669;"></i>
        </div>
        <div class="result-title" style="font-size: 1.2rem; font-weight: 600;">N-Up PDF Created!</div>
        <div class="result-message" id="resultMessage"></div>
        <button id="downloadPdfBtn" class="btn-primary" style="margin-top: 1rem;">
            <i class="fas fa-download"></i> Download N-Up PDF
        </button>
    </div>

    <div class="footer">
        <i class="fas fa-shield-alt"></i> All processing happens locally | Multiple pages arranged per sheet for printing
    </div>
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/129.js');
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
$tool_slug = 'nup-pdf';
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