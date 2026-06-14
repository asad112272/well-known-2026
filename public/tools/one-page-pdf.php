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
$tool_slug = 'one-page-pdf';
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
    <script src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"></script>
    <style>
        :root {
            --primary-color: #dc2626;
            --primary-dark: #b91c1c;
            --secondary-color: #6c757d;
            --success-color: #10b981;
            --danger-color: #dc3545;
            --warning-color: #f59e0b;
            --light-color: #fef2f2;
            --dark-color: #1f2937;
            --border-color: #fecaca;
            --shadow: 0 4px 6px rgba(220, 38, 38, 0.1);
            --shadow-hover: 0 8px 16px rgba(220, 38, 38, 0.15);
            --border-radius: 12px;
            --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

       
        /* Upload Section */
        .upload-section {
            animation: slideUp 0.6s ease-out;
        }

        @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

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
        .upload-area.dragover {
            border-color: var(--primary-dark);
            background: #fee2e2;
            transform: translateY(-4px);
        }

        .upload-content {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
        }

        .upload-icon {
            font-size: 4rem;
            color: var(--primary-color);
        }

        .upload-area h3 {
            font-size: 1.5rem;
            color: var(--dark-color);
            font-weight: 600;
        }

        .upload-area p {
            color: var(--secondary-color);
            font-size: 1rem;
        }

        .upload-note {
            color: var(--warning-color);
            font-size: 0.85rem;
            padding: 0.5rem 1rem;
            background: rgba(245, 158, 11, 0.1);
            border-radius: 20px;
        }

        /* Hidden Class */
        .hidden {
            display: none !important;
        }

      
        .section-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1.25rem 1.5rem;
            background: none;
            border-bottom: 1px solid var(--border-color);
        }

        .section-header h2 {
            color: var(--primary-color);
            font-size: 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }

        .step-indicator {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: var(--secondary-color);
            font-size: 0.85rem;
        }

        .step-dot {
            width: 8px;
            height: 8px;
            background: var(--border-color);
            border-radius: 50%;
        }

        .step-dot.active {
            background: var(--primary-color);
        }

        .config-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1.5rem;
            padding: 1.5rem;
        }

        .form-group {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
        }

        .form-group.full-width {
            grid-column: 1 / -1;
        }

        .form-group label {
            font-weight: 600;
            color: var(--dark-color);
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .form-control {
            padding: 0.75rem 1rem;
            border: 2px solid var(--border-color);
            border-radius: 8px;
            font-size: 0.95rem;
            transition: var(--transition);
            background: white;
        }

        .form-control:focus {
            outline: none;
            border-color: var(--primary-color);
        }

        input[type="range"] {
            width: 100%;
            height: 6px;
            -webkit-appearance: none;
            background: var(--border-color);
            border-radius: 3px;
        }

        input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 20px;
            height: 20px;
            background: white;
            border: 2px solid var(--primary-color);
            border-radius: 50%;
            cursor: pointer;
        }

        .range-value {
            text-align: center;
            font-size: 0.85rem;
            font-weight: 600;
            color: var(--primary-color);
            margin-top: 0.25rem;
        }

        .radio-group, .checkbox-group {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
        }

        .radio-label, .checkbox-label {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            cursor: pointer;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            border: 1px solid var(--border-color);
            background: white;
        }

        .radio-label input, .checkbox-label input {
            display: none;
        }

        .radio-custom, .checkbox-custom {
            width: 18px;
            height: 18px;
            border: 2px solid var(--border-color);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .radio-label input:checked + .radio-custom {
            border-color: var(--primary-color);
            background: var(--primary-color);
            box-shadow: inset 0 0 0 4px white;
        }

        .checkbox-custom {
            border-radius: 4px;
        }

        .checkbox-label input:checked + .checkbox-custom {
            background: var(--primary-color);
            border-color: var(--primary-color);
        }

        .checkbox-label input:checked + .checkbox-custom::after {
            content: '✓';
            color: white;
            font-size: 12px;
        }

        .help-text {
            font-size: 0.75rem;
            color: var(--secondary-color);
        }

        /* Preview Section */
        .preview-container {
            min-height: 400px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f8fafc;
            overflow: auto;
            padding: 1rem;
        }

        .preview-placeholder {
            text-align: center;
            color: var(--secondary-color);
            padding: 3rem;
        }

        .preview-placeholder i {
            font-size: 3rem;
            margin-bottom: 1rem;
            opacity: 0.5;
        }

        .preview-info {
            display: flex;
            justify-content: space-between;
            padding: 1rem 1.5rem;
            background: var(--light-color);
            border-top: 1px solid var(--border-color);
            font-size: 0.85rem;
        }

        /* Action Buttons */
        .action-buttons {
            display: flex;
            gap: 1rem;
            padding: 1.5rem;
            flex-wrap: wrap;
        }

        .btn {
            padding: 0.75rem 1.5rem;
            border: none;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            transition: var(--transition);
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
        }

        .btn-primary {
            background: var(--primary-color);
            color: white;
        }

        .btn-primary:hover {
            background: var(--primary-dark);
            transform: translateY(-2px);
        }

        .btn-secondary {
            background: var(--secondary-color);
            color: white;
        }

        .btn-secondary:hover {
            background: #5a6268;
            transform: translateY(-2px);
        }

        .btn-success {
            background: var(--success-color);
            color: white;
        }

        .btn-success:hover {
            background: #059669;
            transform: translateY(-2px);
        }

        /* Progress Bar */
        .progress-container {
            padding: 0 1.5rem 1.5rem 1.5rem;
        }

        .progress-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 0.5rem;
            font-size: 0.85rem;
            font-weight: 600;
        }

        .progress-bar {
            height: 8px;
            background: var(--border-color);
            border-radius: 4px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: var(--primary-color);
            width: 0%;
            transition: width 0.3s;
        }

        .progress-details {
            display: flex;
            justify-content: space-between;
            margin-top: 0.5rem;
            font-size: 0.75rem;
            color: var(--secondary-color);
        }

        /* Download Section */
        .download-section {
            padding: 1.5rem;
            text-align: center;
        }

        .download-success {
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
            border-radius: 1rem;
            padding: 2rem;
            border: 1px solid #bbf7d0;
        }

        .download-success i {
            font-size: 4rem;
            color: var(--success-color);
            margin-bottom: 1rem;
        }

        .download-success h3 {
            margin-bottom: 0.5rem;
            color: var(--dark-color);
        }

        .download-info {
            background: white;
            padding: 0.75rem;
            border-radius: 8px;
            margin: 1rem 0;
        }

        /* Toast Notifications */
        #toastContainer {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 1000;
        }

        .toast {
            background: white;
            padding: 0.75rem 1rem;
            border-radius: 8px;
            margin-top: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: var(--shadow-hover);
            border-left: 4px solid var(--primary-color);
            animation: slideInRight 0.3s ease;
        }

        .toast.success { border-left-color: var(--success-color); }
        .toast.error { border-left-color: var(--danger-color); }
        .toast.warning { border-left-color: var(--warning-color); }

        @keyframes slideInRight {
            from { opacity: 0; transform: translateX(100px); }
            to { opacity: 1; transform: translateX(0); }
        }

        footer {
            text-align: center;
            padding: 1rem 2rem;
            border-top: 1px solid var(--border-color);
            color: var(--secondary-color);
            font-size: 0.75rem;
        }

        @media (max-width: 768px) {
            body { padding: 1rem; }
            .config-grid { grid-template-columns: 1fr; }
            .action-buttons { flex-direction: column; }
            .btn { width: 100%; justify-content: center; }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-compress-alt"></i> PDF to One Page Converter</h1>
        <p>Stack ALL pages from your PDF into ONE single long page</p>
        
    </div>

<div class="main-content">
            <!-- Upload Section - Initially visible -->
        <section class="upload-section" id="uploadSection">
            <div class="upload-area" id="dropArea">
                <div class="upload-content">
                    <i class="fas fa-file-pdf upload-icon"></i>
                    <h3>Upload Your PDF File</h3>
                    <p>Drag and drop your PDF file here, or click to browse</p>
                    <p class="upload-note"><i class="fas fa-info-circle"></i> All pages will be stacked into ONE single long page</p>
                    <input type="file" id="pdfInput" accept=".pdf" hidden>
                    <button class="btn btn-primary" id="browseBtn"><i class="fas fa-folder-open"></i> Browse Files</button>
                </div>
            </div>
        </section>

        <!-- Configuration Section -->
        <section class="card hidden" id="configSection">
            <div class="section-header">
                <h2><i class="fas fa-sliders-h"></i> Configure Output</h2>
                <div class="step-indicator"><span>Step 2 of 3</span><div class="step-dot active"></div></div>
            </div>
            <div class="config-grid">
                <div class="form-group">
                    <label><i class="fas fa-arrows-alt"></i> Layout Mode</label>
                    <select id="layoutMode" class="form-control">
                        <option value="vertical">Vertical (Stack Top-to-Bottom)</option>
                        <option value="horizontal">Horizontal (Side-by-Side)</option>
                        <option value="grid">Grid Layout</option>
                    </select>
                </div>
                <div class="form-group grid-config" id="gridConfig" style="display:none">
                    <label>Grid Columns</label>
                    <input type="range" id="gridColumns" min="1" max="5" value="2">
                    <div class="range-value" id="columnsValue">2 columns</div>
                </div>
                <div class="form-group">
                    <label><i class="fas fa-search"></i> Page Scale (%)</label>
                    <input type="range" id="pageScale" min="30" max="150" value="100">
                    <div class="range-value" id="scaleValue">100%</div>
                </div>
                <div class="form-group">
                    <label><i class="fas fa-arrows-alt-v"></i> Spacing (mm)</label>
                    <input type="range" id="spacing" min="0" max="50" value="15">
                    <div class="range-value" id="spacingValue">15 mm</div>
                </div>
                <div class="form-group">
                    <label><i class="fas fa-palette"></i> Background</label>
                    <div class="radio-group">
                        <label class="radio-label"><input type="radio" name="background" value="white" checked><span class="radio-custom"></span>White</label>
                        <label class="radio-label"><input type="radio" name="background" value="transparent"><span class="radio-custom"></span>Transparent</label>
                    </div>
                </div>
                <div class="form-group full-width">
                    <label class="checkbox-label"><input type="checkbox" id="autoFit" checked><span class="checkbox-custom"></span>Auto-fit page size to contain all pages</label>
                    <div class="help-text">When enabled, output page will automatically resize to fit all pages stacked together</div>
                </div>
            </div>
        </section>

        <!-- Preview Section -->
        <section class="card hidden" id="previewSection">
            <div class="section-header">
                <h2><i class="fas fa-eye"></i> Layout Preview</h2>
                <div class="step-indicator"><span>Step 3 of 3</span><div class="step-dot active"></div></div>
            </div>
            <div class="preview-container" id="previewContainer">
                <div class="preview-placeholder" id="previewPlaceholder">
                    <i class="fas fa-image"></i>
                    <p>Preview will appear here</p>
                </div>
                <div id="previewArea" style="display:none; width:100%; overflow:auto;"></div>
            </div>
            <div class="preview-info">
                <div><strong>Total Pages:</strong> <span id="totalPages">0</span></div>
                <div><strong>Output Size:</strong> <span id="outputSize">-</span></div>
            </div>
        </section>

        <!-- Action Section -->
        <section class="card hidden" id="actionSection">
            <div class="section-header">
                <h2>Convert & Download</h2>
                <div class="step-indicator"><span>Ready</span><div class="step-dot active"></div></div>
            </div>
            <div class="action-buttons">
                <button class="btn btn-secondary" id="previewBtn">Update Preview</button>
                <button class="btn btn-primary" id="convertBtn">Convert</button>
            </div>
            <div class="progress-container hidden" id="progressContainer">
                <div class="progress-header"><span>Processing</span><span id="progressText">0%</span></div>
                <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
                <div class="progress-details"><span id="pageProgress">Page 0 of 0</span></div>
            </div>
            <div class="download-section hidden" id="downloadSection">
                <div class="download-success">
                    <i class="fas fa-check-circle"></i>
                    <h3>Conversion Complete!</h3>
                    <p>All <span id="convertedPages">0</span> pages have been stacked into ONE single page.</p>
                    <div class="download-info"><strong>Note:</strong> Output file contains all pages stacked vertically/horizontally on one page.</div>
                    <div class="action-buttons" style="padding:0; margin-top:1rem;">
                        <button class="btn btn-success" id="downloadBtn">Download</button>
                        <button class="btn btn-secondary" id="restartBtn">Convert Another PDF</button>
                    </div>
                </div>
            </div>
        </section>
   
</div>

<div id="toastContainer"></div>

   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/94.js');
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


