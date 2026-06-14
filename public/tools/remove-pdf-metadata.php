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
$tool_slug = 'remove-pdf-metadata';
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
            background: #dbeafe;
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
            background: #dbeafe;
            padding: 6px 16px;
            border-radius: 30px;
            color: #1e40af;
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
            background: #eff6ff;
            border-radius: 1.5rem;
            padding: 1.8rem;
            height: fit-content;
            position: sticky;
            top: 1rem;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.35rem;
            color: #2563eb;
            margin-bottom: 1.2rem;
            display: flex;
            align-items: center;
            gap: 8px;
            border-left: 4px solid #3b82f6;
            padding-left: 12px;
        }

        .metadata-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 1rem;
            margin-bottom: 1.5rem;
        }

        .metadata-card {
            background: #f8fafc;
            border-radius: 1rem;
            padding: 1rem;
            border: 1px solid #e2e8f0;
        }

        .metadata-label {
            font-size: 0.7rem;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 0.3rem;
        }

        .metadata-value {
            font-weight: 600;
            color: #1e293b;
            font-size: 0.85rem;
            word-break: break-all;
        }

        .metadata-empty {
            color: #94a3b8;
            font-style: italic;
        }

        .stats-bar {
            background: #dbeafe;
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
            color: #1e40af;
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
            border: 1px solid #bfdbfe;
            background: white;
            font-size: 0.9rem;
            cursor: pointer;
        }

        .btn-convert {
            background: #3b82f6;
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
            background: #2563eb;
            transform: translateY(-2px);
        }

        .btn-convert:disabled {
            background: #93c5fd;
            cursor: not-allowed;
            transform: none;
        }

        .preview-box {
            background: #f8fafc;
            border: 2px solid #bfdbfe;
            border-radius: 12px;
            padding: 15px;
            margin-bottom: 15px;
            text-align: center;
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
            stroke: #bfdbfe;
        }

        .progress-circle .fill {
            stroke: #3b82f6;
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
            color: #2563eb;
        }

        .progress-wrapper {
            margin-top: 1.5rem;
            background: #dbeafe;
            border-radius: 1rem;
            padding: 1rem;
            text-align: center;
        }

        .progress-msg {
            margin-top: 10px;
            font-weight: 600;
            color: #1e40af;
            text-align: center;
            font-size: 0.85rem;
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

        .result-icon {
            font-size: 48px;
            color: #10b981;
            margin-bottom: 10px;
        }

        .result-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: #059669;
            margin-bottom: 5px;
        }

        .result-message {
            font-size: 0.85rem;
            color: #1e293b;
        }

        .btn-download {
            background: #10b981;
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
            background: #059669;
            transform: translateY(-2px);
        }

        .action-buttons {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
            flex-wrap: wrap;
            justify-content: center;
        }

        .btn-secondary {
            background: #f1f5f9;
            color: #475569;
            padding: 0.7rem 1.2rem;
            border: 1px solid #e2e8f0;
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

        .footer {
            text-align: center;
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #bfdbfe;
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
            border: 4px solid #bfdbfe;
            border-top-color: #3b82f6;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .loading-text {
            font-weight: 600;
            color: #2563eb;
            margin-top: 10px;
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
            .metadata-grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
<div class="card">
    <div class="headert">
        <h1><i class="fas fa-shield-alt"></i> Remove Metadata</h1>
        <p>Strip hidden data from your PDF • Protect your privacy</p>
        
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size: 36px; color: #3b82f6;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size: 24px; color: #444;"></i></div>
                    <div class="icon-box"><i class="fas fa-trash-alt" style="font-size: 36px; color: #dc2626;"></i></div>
                </div>
                <h3>Drop PDF files here</h3>
                <p>Upload a PDF file to remove all hidden metadata</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose PDF File
                </button>
                <div class="badges-container">
                    <div class="badge-item"><i class="fas fa-user-secret"></i> Privacy First</div>
                    <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
                    <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
                </div>
                <input type="file" id="fileInput" accept=".pdf" style="display: none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="stats-bar">
                <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
                <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
                <span class="stats-item"><i class="fas fa-tags"></i> <span id="metadataCount">0</span> metadata fields</span>
            </div>
            
            <div id="editorLayout" class="editor-layout">
                <div class="info-section">
                    <div class="section-title"><i class="fas fa-info-circle"></i> Current Metadata</div>
                    <div id="metadataGrid" class="metadata-grid"></div>
                    
                    <div class="section-title" style="margin-top: 1rem;"><i class="fas fa-shield-virus"></i> What Gets Removed</div>
                    <div class="metadata-grid" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));">
                        <div class="metadata-card"><div class="metadata-label"><i class="fas fa-user"></i> Author</div><div class="metadata-value">Document author name</div></div>
                        <div class="metadata-card"><div class="metadata-label"><i class="fas fa-calendar"></i> Creation Date</div><div class="metadata-value">When document was created</div></div>
                        <div class="metadata-card"><div class="metadata-label"><i class="fas fa-pen"></i> Producer</div><div class="metadata-value">Software that created the PDF</div></div>
                        <div class="metadata-card"><div class="metadata-label"><i class="fas fa-tag"></i> Title/Subject</div><div class="metadata-value">Document title and subject</div></div>
                        <div class="metadata-card"><div class="metadata-label"><i class="fas fa-key"></i> Keywords</div><div class="metadata-value">Search keywords</div></div>
                        <div class="metadata-card"><div class="metadata-label"><i class="fas fa-clock"></i> Modification Date</div><div class="metadata-value">Last modified timestamp</div></div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> Removal Settings</div>
                    
                    <div class="setting-group">
                        <label><i class="fas fa-check-square"></i> Remove All Metadata</label>
                        <select id="removeOptions">
                            <option value="all" selected>Remove All Metadata (Recommended)</option>
                            <option value="standard">Remove Standard Metadata Only</option>
                            <option value="custom">Keep Selected Fields</option>
                        </select>
                    </div>

                    <div id="customFieldsDiv" class="hidden">
                        <div class="setting-group">
                            <label><i class="fas fa-user"></i> Author</label>
                            <select id="keepAuthor">
                                <option value="remove">Remove Author</option>
                                <option value="keep">Keep Author</option>
                            </select>
                        </div>
                        <div class="setting-group">
                            <label><i class="fas fa-calendar"></i> Creation Date</label>
                            <select id="keepCreationDate">
                                <option value="remove">Remove Creation Date</option>
                                <option value="keep">Keep Creation Date</option>
                            </select>
                        </div>
                        <div class="setting-group">
                            <label><i class="fas fa-tag"></i> Title</label>
                            <select id="keepTitle">
                                <option value="remove">Remove Title</option>
                                <option value="keep">Keep Title</option>
                            </select>
                        </div>
                    </div>

                    <div class="preview-box">
                        <div style="margin-bottom: 8px; font-size: 0.8rem;">Privacy Note:</div>
                        <div style="font-size: 0.7rem; color: #1e40af;">
                            <i class="fas fa-info-circle"></i> Removing metadata helps protect your privacy by stripping hidden information that could identify you or your organization.
                        </div>
                    </div>
                    
                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-trash-alt"></i> Remove Metadata
                    </button>
                </div>
            </div>

            <div id="progressArea" class="progress-wrapper hidden">
                <div class="progress-circle">
                    <svg width="80" height="80">
                        <circle class="bg" cx="40" cy="40" r="36" stroke="#bfdbfe" stroke-width="4" fill="none"/>
                        <circle class="fill" cx="40" cy="40" r="36" stroke="#3b82f6" stroke-width="4" fill="none" stroke-dasharray="226.19" stroke-dashoffset="226.19"/>
                    </svg>
                    <div id="progressPercent" class="progress-text-circle">0%</div>
                </div>
                <div id="progressMsg" class="progress-msg">Processing...</div>
            </div>

            <div id="resultSection" class="result-section">
                <div class="result-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="result-title">Metadata Removed Successfully!</div>
                <div class="result-message" id="resultMessage">All hidden metadata has been stripped from your PDF</div>
                <div class="action-buttons">
                    <button id="downloadBtn" class="btn-download">
                        <i class="fas fa-download"></i> Download Clean PDF
                    </button>
                    <button id="convertAnotherBtn" class="btn-secondary">
                        <i class="fas fa-plus"></i> Process Another PDF
                    </button>
                </div>
            </div>

            <div class="footer">
                <i class="fas fa-lock"></i> Your file is processed locally in your browser
            </div>
        </div>
    </div>
</div>

<div id="loadingOverlay" class="loading-overlay">
    <div class="loading-card">
        <div class="loading-spinner"></div>
        <div id="loadingText" class="loading-text">Loading PDF file...</div>
    </div>
</div>

    <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/128.js');
echo $js_content;
?>
</script>
   
    </main> 
    <?php include_once '../../includes/footer.php'; ?>
