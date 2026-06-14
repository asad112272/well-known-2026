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
       
        
        .format-badges {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            justify-content: center;
            margin-top: 10px
        }

        .format-badge {
            background: rgba(255, 255, 255, .2);
            padding: 4px 12px;
            border-radius: 20px;
            font-size: .7rem;
            font-weight: 500
        }

        

        .upload-area.dragover {
            background: #fee2e2;
            border-color: #dc2626;
            transform: scale(.98)
        }

        .upload-area.has-file {
            border-style: solid;
            border-color: #fca5a5;
            background: #fff5f5
        }

        .upload-icon-wrap {
            background: #fee2e2;
            width: 72px;
            height: 72px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin:1rem auto;
            transition: all .3s;
        }

        .upload-area:hover .upload-icon-wrap {
            background: #fecaca
        }

        .upload-icon-wrap i {
            font-size: 1.8rem;
            color: #04AA6D
        }

        .upload-area h3 {
            font-size: 1rem;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 4px
        }

        .upload-area p {
            font-size: .82rem;
            color: #9ca3af
        }

        .btn-choose {
            background: #dc2626;
            border: none;
            padding: .65rem 1.5rem;
            border-radius: 40px;
            font-size: .88rem;
            font-weight: 600;
            color: white;
            cursor: pointer;
            transition: all .2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            margin-top: 1rem;
        }

        .btn-choose:hover {
            background: #b91c1c;
            transform: translateY(-1px)
        }

        /* File card (after selection) */
        .file-card {
            display: none;
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 1rem;
            padding: 1rem 1.2rem;
            margin-top: 1.2rem;
            flex-direction: row;
            align-items: center;
            gap: 12px;
            text-align: left;
        }

        .file-card.show {
            display: flex
        }

        .file-card-icon {
            background: #fee2e2;
            width: 44px;
            height: 44px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        .file-card-icon i {
            font-size: 1.2rem;
            color: #dc2626
        }

        .file-card-info {
            flex: 1;
            min-width: 0
        }

        .file-card-name {
            font-size: .88rem;
            font-weight: 700;
            color: #1f2937;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis
        }

        .file-card-meta {
            font-size: .75rem;
            color: #9ca3af;
            margin-top: 2px
        }

        .file-card-remove {
            background: none;
            border: none;
            cursor: pointer;
            color: #fca5a5;
            font-size: 1rem;
            padding: 4px;
            border-radius: 6px;
            transition: all .2s;
            flex-shrink: 0;
        }

        .file-card-remove:hover {
            color: #dc2626;
            background: #fef2f2
        }

        /* Convert button */
        .btn-convert {
            background: #dc2626;
            width: 100%;
            padding: 1rem;
            border: none;
            border-radius: 50px;
            font-size: 1.05rem;
            font-weight: 700;
            color: white;
            margin-top: 1.2rem;
            cursor: pointer;
            transition: all .2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }

        .btn-convert:hover:not(:disabled) {
            background: #b91c1c;
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(220, 38, 38, .3)
        }

        .btn-convert:disabled {
            background: #fca5a5;
            cursor: not-allowed;
            transform: none;
            box-shadow: none
        }

        /* Progress area */
        .progress-area {
            display: none;
            margin-top: 1.2rem;
            background: #fef2f2;
            border-radius: 1rem;
            padding: 1.2rem;
            text-align: center;
        }

        .progress-area.show {
            display: block
        }

        .progress-circle {
            width: 64px;
            height: 64px;
            position: relative;
            margin: 0 auto 10px
        }

        .progress-circle svg {
            transform: rotate(-90deg)
        }

        .progress-circle circle {
            fill: none;
            stroke-width: 5
        }

        .progress-circle .bg {
            stroke: #fecaca
        }

        .progress-circle .fill {
            stroke: #dc2626;
            stroke-dasharray: 175.93;
            stroke-dashoffset: 175.93;
            transition: stroke-dashoffset .4s ease;
            stroke-linecap: round;
        }

        .progress-circle-text {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: .75rem;
            font-weight: 700;
            color: #dc2626;
        }

        .progress-steps {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: 8px
        }

        .progress-step {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: .78rem;
            font-weight: 600;
            padding: 6px 10px;
            border-radius: 8px;
            color: #9ca3af;
            transition: all .3s;
        }

        .progress-step.active {
            color: #dc2626;
            background: #fee2e2
        }

        .progress-step.done {
            color: #16a34a;
            background: #dcfce7
        }

        .progress-step i {
            font-size: .75rem;
            width: 14px;
            text-align: center
        }

        /* Result area */
        .result-area {
            display: none;
            margin-top: 1.2rem;
            border: 1px solid #fecaca;
            border-radius: 1.2rem;
            overflow: hidden;
        }

        .result-area.show {
            display: block
        }

        .result-header {
            background: #dcfce7;
            border-bottom: 1px solid #bbf7d0;
            padding: 12px 16px;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .result-header i {
            font-size: 1.1rem;
            color: #16a34a
        }

        .result-header-text {
            font-size: .9rem;
            font-weight: 700;
            color: #166534
        }

        .result-header-sub {
            font-size: .72rem;
            color: #4ade80;
            font-weight: 500
        }

        .result-body {
            padding: 1rem 1.2rem
        }

        .result-meta {
            display: flex;
            justify-content: space-between;
            font-size: .78rem;
            color: #6b7280;
            padding: 5px 0;
            border-bottom: 1px solid #f3f4f6;
        }

        .result-meta span:last-child {
            font-weight: 600;
            color: #1f2937
        }

        .result-actions {
            display: flex;
            gap: 10px;
            margin-top: 1rem;
            flex-wrap: wrap
        }

        .btn-download {
            flex: 1;
            background: #dc2626;
            color: white;
            border: none;
            padding: .75rem 1rem;
            border-radius: 40px;
            font-size: .88rem;
            font-weight: 700;
            cursor: pointer;
            transition: all .2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            min-width: 140px;
        }

        .btn-download:hover {
            background: #b91c1c;
            transform: translateY(-1px)
        }

        .btn-another {
            flex: 1;
            background: #fef2f2;
            color: #dc2626;
            border: 1.5px solid #fecaca;
            padding: .75rem 1rem;
            border-radius: 40px;
            font-size: .88rem;
            font-weight: 700;
            cursor: pointer;
            transition: all .2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            min-width: 140px;
        }

        .btn-another:hover {
            background: #fee2e2;
            border-color: #f87171
        }

        /* Error area */
        .error-area {
            display: none;
            margin-top: 1.2rem;
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 1rem;
            padding: 1rem 1.2rem;
            align-items: center;
            gap: 10px;
        }

        .error-area.show {
            display: flex
        }

        .error-area i {
            color: #dc2626;
            font-size: 1.1rem;
            flex-shrink: 0
        }

        .error-text {
            font-size: .82rem;
            color: #b91c1c;
            font-weight: 600
        }

        /* Trust badges */
        .trust-row {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 1.4rem;
            flex-wrap: wrap
        }

        .trust-badge {
            display: flex;
            align-items: center;
            gap: 7px;
            background: #fef2f2;
            padding: 6px 14px;
            border-radius: 30px;
            color: #dc2626;
            font-size: .78rem;
            font-weight: 600;
        }

        /* Toast */
        .toast {
            position: fixed;
            bottom: 28px;
            right: 28px;
            background: #1f2937;
            color: white;
            padding: 12px 22px;
            border-radius: 50px;
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: .88rem;
            box-shadow: 0 8px 24px rgba(0, 0, 0, .25);
            animation: slideIn .3s ease;
        }

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(60px)
            }
            to {
                opacity: 1;
                transform: translateX(0)
            }
        }

        @media(max-width: 480px) {
            .main-content {
                padding: 1.4rem
            }
            .result-actions {
                flex-direction: column
            }
            .btn-download, .btn-another {
                min-width: 0
            }
        }
    </style>

    <div class="card">
        <!-- Header -->
        <div class="headert">
            <h1><i class="fas fa-file-excel"></i> Excel to PDF</h1>
            <p>Convert your Excel spreadsheets to PDF instantly — no software needed</p>
            
        </div>

        <!-- Main -->
        <div class="main-content">
            <!-- Upload zone -->
            <div class="upload-area" id="dropArea">
                <div class="upload-icon-wrap">
                    <i class="fas fa-file-excel"></i>
                </div>
                <h3>Drop your Excel file here</h3>
                <p>Supports .xlsx and .xls files</p>
                <button class="btn-choose" id="chooseBtn" type="button">
                    <i class="fas fa-folder-open"></i> Choose File
                </button>
                <input type="file" id="fileInput" hidden accept=".xlsx,.xls">
            </div>

            <!-- File card -->
            <div class="file-card" id="fileCard">
                <div class="file-card-icon"><i class="fas fa-file-excel"></i></div>
                <div class="file-card-info">
                    <div class="file-card-name" id="fileName">—</div>
                    <div class="file-card-meta" id="fileMeta">—</div>
                </div>
                <button class="file-card-remove" id="removeBtn" title="Remove file">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <!-- Convert button -->
            <button class="btn-convert" id="convertBtn" disabled>
                <i class="fas fa-file-pdf"></i> Convert to PDF
            </button>

            <!-- Progress -->
            <div class="progress-area" id="progressArea">
                <div class="progress-circle">
                    <svg width="64" height="64" viewBox="0 0 64 64">
                        <circle class="bg" cx="32" cy="32" r="28"/>
                        <circle class="fill" id="progressArc" cx="32" cy="32" r="28"/>
                    </svg>
                    <div class="progress-circle-text" id="progressPct">0%</div>
                </div>
                <div class="progress-steps">
                    <div class="progress-step" id="step1"><i class="fas fa-upload"></i> Uploading file…</div>
                    <div class="progress-step" id="step2"><i class="fas fa-cog"></i> Converting to PDF…</div>
                    <div class="progress-step" id="step3"><i class="fas fa-download"></i> Preparing download…</div>
                </div>
            </div>

            <!-- Error -->
            <div class="error-area" id="errorArea">
                <i class="fas fa-exclamation-circle"></i>
                <span class="error-text" id="errorText">Conversion failed. Please try again.</span>
            </div>

            <!-- Result -->
            <div class="result-area" id="resultArea">
                <div class="result-header">
                    <i class="fas fa-check-circle"></i>
                    <div>
                        <div class="result-header-text">PDF Ready — Downloading automatically</div>
                        <div class="result-header-sub" id="resultSub">converted.pdf</div>
                    </div>
                </div>
                <div class="result-body">
                    <div class="result-meta"><span>Original file</span><span id="resOrigName">—</span></div>
                    <div class="result-meta"><span>Original size</span><span id="resOrigSize">—</span></div>
                    <div class="result-meta"><span>PDF size</span><span id="resPdfSize">—</span></div>
                    <div class="result-meta"><span>Status</span><span style="color:#16a34a">✅ Converted successfully</span></div>
                    <div class="result-actions">
                        <button class="btn-download" id="dlBtn">
                            <i class="fas fa-download"></i> Download Again
                        </button>
                        <button class="btn-another" id="anotherBtn">
                            <i class="fas fa-plus"></i> Convert Another
                        </button>
                    </div>
                </div>
            </div>

            <!-- Trust badges -->
            <div class="trust-row">
                <div class="trust-badge"><i class="fas fa-lock"></i> Secure</div>
                <div class="trust-badge"><i class="fas fa-server"></i> No storage</div>
                <div class="trust-badge"><i class="fas fa-bolt"></i> Fast</div>
                <div class="trust-badge"><i class="fas fa-gem"></i> Free</div>
            </div>
        </div>
    </div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/9.js');
echo $js_content;
?>
</script>
</main>
<?php
// Get tool content from database
$tool_slug = 'excel-advanced-to-pdf';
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