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
<main class="main-content1" id="main-content">
   
   
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"></script>
    <style>
        :root {
            --primary: #dc2626;
            --primary-dark: #b91c1c;
            --success: #10b981;
            --error: #ef4444;
            --text: #111827;
            --text-light: #6b7280;
            --border: #fecaca;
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
       
        
        .upload-text {
            font-size: 1.25rem;
            font-weight: 600;
            color: var(--text);
            margin-bottom: 8px;
        }
        
        .upload-hint {
            font-size: 0.9rem;
            color: var(--text-light);
            margin-bottom: 20px;
        }
        
        .btn {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            padding: 12px 28px;
            border: none;
            border-radius: 50px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            font-size: 1rem;
        }
        
        .btn-primary {
            background: #dc2626;
            color: white;
        }
        
        .btn-primary:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(220, 38, 38, 0.3);
        }
        
        .btn-primary:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
        
        .btn-secondary {
            background-color: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }
        
        .btn-secondary:hover {
            background-color: #fee2e2;
        }
        
        .btn-success {
            background: #dc2626;
            color: white;
        }
        
        .btn-success:hover {
            background: #333;
        }
        
        .file-info {
            background: #fef2f2;
            border-radius: 16px;
            padding: 16px;
            margin-bottom: 24px;
            display: none;
        }
        
        .file-details {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .file-icon {
            font-size: 40px;
            color: #dc2626;
        }
        
        .file-name {
            font-weight: 600;
            margin-bottom: 4px;
            word-break: break-all;
        }
        
        .file-size {
            font-size: 0.85rem;
            color: var(--text-light);
        }
        
        .quality-selector {
            margin: 16px 0;
            padding: 12px;
            background: #fef2f2;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 16px;
            flex-wrap: wrap;
        }
        
        .quality-label {
            font-weight: 600;
            font-size: 0.9rem;
            color: #b91c1c;
        }
        
        .quality-option {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .slides-preview {
            display: none;
            margin-top: 24px;
        }
        
        .slides-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
            flex-wrap: wrap;
            gap: 12px;
        }
        
        .slides-title {
            font-weight: 600;
            font-size: 1.1rem;
            color: #dc2626;
        }
        
        .slides-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 16px;
            max-height: 500px;
            overflow-y: auto;
            padding: 8px;
            border: 1px solid #fecaca;
            border-radius: 16px;
            background: #fef2f2;
        }
        
        .slide-card {
            background: white;
            border-radius: 12px;
            padding: 12px;
            text-align: center;
            border: 1px solid #fecaca;
            transition: all 0.2s;
        }
        
        .slide-card:hover {
            box-shadow: 0 4px 12px rgba(220, 38, 38, 0.1);
            transform: translateY(-2px);
        }
        
        .slide-number {
            font-size: 0.75rem;
            color: var(--text-light);
            margin-top: 8px;
        }
        
        .slide-preview-img {
            width: 100%;
            height: auto;
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            background: white;
        }
        
        .progress-container {
            display: none;
            margin-top: 24px;
        }
        
        .progress-bar {
            background: #fecaca;
            border-radius: 12px;
            overflow: hidden;
            height: 8px;
        }
        
        .progress-fill {
            background: #dc2626;
            width: 0%;
            height: 100%;
            transition: width 0.3s;
        }
        
        .progress-text {
            text-align: center;
            margin-top: 12px;
            font-size: 0.9rem;
            color: var(--text-light);
        }
        
        .result-section {
            display: none;
            margin-top: 24px;
            background: #fef2f2;
            border-radius: 16px;
            padding: 24px;
            text-align: center;
            border: 1px solid #fecaca;
        }
        
        .result-icon {
            font-size: 48px;
            color: #dc2626;
            margin-bottom: 12px;
        }
        
        .error-message {
            display: none;
            padding: 14px;
            background: #fee2e2;
            color: var(--error);
            border-radius: 12px;
            margin-top: 16px;
            text-align: center;
        }
        
        .action-buttons {
            display: flex;
            gap: 16px;
            margin-top: 24px;
            flex-wrap: wrap;
            justify-content: center;
        }
        
        .spinner {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 2px solid rgba(255,255,255,0.3);
            border-radius: 50%;
            border-top-color: white;
            animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        @media (max-width: 640px) {
            .main-content { padding: 20px; }
            .btn { width: 100%; justify-content: center; }
            .action-buttons { flex-direction: column; }
            .slides-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
        }
        
        
        .badge {
            display: inline-block;
            background: #fee2e2;
            padding: 4px 8px;
            border-radius: 20px;
            font-size: 0.75rem;
            color: #dc2626;
        }
        
        .info-note {
            background: #fef2f2;
            padding: 12px;
            border-radius: 12px;
            margin-top: 16px;
            font-size: 0.85rem;
            color: #b91c1c;
            text-align: center;
        }
        .neon-upload-icon {
    position: relative;
    display: inline-block;
}

.neon-upload-icon i {
    font-size: 45px;
    background: linear-gradient(45deg, #ff0066, #ff6600, #04AA6D, #dc2626, #dc2626);
    background-size: 300% 300%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: neonPulse 3s ease infinite, gradientShift 3s ease infinite;
    filter: drop-shadow(0 0 10px rgba(255,0,102,0.5));
    margin-bottom:25px;
}


@keyframes neonPulse {
    0%, 100% {
        filter: drop-shadow(0 0 10px rgba(255,0,102,0.5));
    }
    50% {
        filter: drop-shadow(0 0 25px rgba(255,102,0,0.8));
    }
}

@keyframes gradientShift {
    0% {
        background-position: 0% 50%;
    }
    50% {
        background-position: 100% 50%;
    }
    100% {
        background-position: 0% 50%;
    }
}

@keyframes glowPulse {
    0%, 100% {
        opacity: 0.5;
        transform: translate(-50%, -50%) scale(1);
    }
    50% {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1.2);
    }
}
    </style>

    <div class="card">
        <div class="headert">
            <h1><i class="fas fa-file-powerpoint"></i> PowerPoint to PDF Converter</h1>
            <p>High Quality Conversion - Preserve original slide quality</p>
        </div>
        
        <div class="main-content">
            <div class="upload-area" id="uploadArea">
                <div class="neon-upload-icon">
    <i class="fas fa-cloud-upload-alt"></i>
    <div class="neon-glow"></div>
</div>

                <div class="upload-text">Drag & drop your PowerPoint file</div>
                <div class="upload-hint">or click to browse (.pptx only)</div>
                <button class="btn btn-primary" id="selectFileBtn">
                    <i class="fas fa-folder-open"></i> Select File
                </button>
                <input type="file" id="fileInput" accept=".pptx" style="display: none;">
            </div>
            
            <div class="file-info" id="fileInfo">
                <div class="file-details">
                    <div class="file-icon">
                        <i class="fas fa-file-powerpoint"></i>
                    </div>
                    <div>
                        <div class="file-name" id="fileName"></div>
                        <div class="file-size" id="fileSize"></div>
                    </div>
                </div>
            </div>
            
            <div class="quality-selector" id="qualitySelector" style="display: none;">
                <span class="quality-label"><i class="fas fa-image"></i> Image Quality:</span>
                <label class="quality-option">
                    <input type="radio" name="quality" value="high" checked> High Quality (Recommended)
                </label>
                <label class="quality-option">
                    <input type="radio" name="quality" value="original"> Original (Best Quality)
                </label>
            </div>
            
            <div class="slides-preview" id="slidesPreview">
                <div class="slides-header">
                    <div class="slides-title">
                        <i class="fas fa-images"></i> Slide Previews
                        <span class="badge" id="slideCount"></span>
                    </div>
                    <button class="btn btn-primary" id="convertToPdfBtn">
                        <i class="fas fa-file-pdf"></i> Convert to PDF
                    </button>
                </div>
                <div class="slides-grid" id="slidesGrid"></div>
            </div>
            
            <div class="progress-container" id="progressContainer">
                <div class="progress-bar">
                    <div class="progress-fill" id="progressFill"></div>
                </div>
                <div class="progress-text" id="progressText">Processing slides...</div>
            </div>
            
            <div class="result-section" id="resultSection">
                <div class="result-icon">
                    <i class="fas fa-file-pdf"></i>
                </div>
                <div class="result-title">PDF Created Successfully!</div>
                <div class="result-message" id="resultMessage">Your high-quality PDF is ready to download</div>
                <div class="action-buttons">
                    <button class="btn btn-success" id="downloadBtn">
                        <i class="fas fa-download"></i> Download
                    </button>
                    <button class="btn btn-secondary" id="convertAnotherBtn">
                        <i class="fas fa-plus"></i> Convert Another
                    </button>
                </div>
            </div>
            
            <div class="error-message" id="errorMessage"></div>
            
            <div class="info-note">
                <i class="fas fa-star"></i> For best quality, use "Original" mode. Images are preserved at their native resolution for sharp, clear PDF output.
            </div>
        </div>
    </div>
   
   
    </main> 
   
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/1.js');
echo $js_content;
?>
</script>
<?php
// Get tool content from database
$tool_slug = 'pptx-to-pdf';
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