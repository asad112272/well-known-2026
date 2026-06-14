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
        
       
   .upload-section {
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

.upload-section:hover {
    transform: translateY(-5px);
    box-shadow: 
          0 0 0 2px #E1E1E2,
        0 0 0 14px #fff,
        0 0 0 16px #ddd;
        0 10px 30px rgba(220, 38, 38, 0.15);
    background-size: 85%;
}
       
        .upload-section.active {
            border-color: #dc2626;
            background-color: #fee2e2;
            transform: scale(0.98);
        }

        .upload-icon {
            font-size: 56px;
            color: #dc2626;
            margin-bottom: 16px;
        }

        .upload-text {
            font-size: 1.1rem;
            color: #1f2937;
            margin-bottom: 12px;
            font-weight: 500;
        }

        .upload-hint {
            font-size: 0.9rem;
            color: #6b7280;
            margin-bottom: 20px;
        }

        .btn {
            padding: 12px 28px;
            border: none;
            border-radius: 60px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }

        .btn-primary {
            background-color: #dc2626;
            color: white;
        }

        .btn-primary:hover {
            background-color: #b91c1c;
            transform: translateY(-2px);
        }

        .btn-secondary {
            background-color: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        .btn-secondary:hover {
            background-color: #fee2e2;
            transform: translateY(-2px);
        }

        #pdf-upload {
            display: none;
        }

        /* File Info Section */
        .file-info {
            display: none;
            background: #fef2f2;
            border-radius: 1rem;
            padding: 20px;
            margin-bottom: 24px;
            border: 1px solid #fecaca;
        }

        .file-details {
            display: flex;
            align-items: center;
            margin-bottom: 0;
        }

        .file-icon {
            font-size: 2rem;
            color: #dc2626;
            margin-right: 15px;
        }

        .file-name {
            font-weight: 600;
            color: #1f2937;
            word-break: break-all;
        }

        /* Conversion Section */
        .conversion-section {
            display: none;
            background: white;
            border-radius: 1rem;
            padding: 24px;
            margin-bottom: 24px;
            border: 1px solid #fecaca;
            text-align: center;
        }

        /* Progress Bar */
        .progress-container {
            width: 100%;
            background-color: #fecaca;
            border-radius: 8px;
            margin: 20px 0;
            display: none;
            overflow: hidden;
        }

        .progress-bar {
            height: 8px;
            border-radius: 8px;
            background-color: #dc2626;
            width: 0%;
            transition: width 0.3s ease;
        }

        .progress-text {
            text-align: center;
            font-size: 0.85rem;
            color: #b91c1c;
            margin-top: 8px;
            font-weight: 500;
        }

        /* Messages */
        .message {
            display: none;
            padding: 16px;
            border-radius: 12px;
            margin-bottom: 24px;
            text-align: center;
            font-weight: 500;
        }

        .message-success {
            background-color: #f0fdf4;
            color: #16a34a;
            border: 1px solid #bbf7d0;
        }

        .message-error {
            background-color: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
        }

        /* Action Buttons */
        .action-buttons {
            display: none;
            justify-content: center;
            gap: 16px;
            margin-top: 24px;
            flex-wrap: wrap;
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

        @media (max-width: 768px) {
            .main-content {
                padding: 1.2rem;
            }
            .header h1 {
                font-size: 1.4rem;
            }
            .upload-section {
                padding: 2rem;
            }
            .action-buttons {
                flex-direction: column;
            }
            .btn {
                width: 100%;
                justify-content: center;
            }
        }
    </style>

<div class="card">
    <div class="headert">
        <h1><i class="fas fa-file-pdf"></i> PDF to Excel Converter</h1>
        <p>Convert PDF documents to Excel spreadsheets (.xlsx format)</p>
       
    </div>

    <div class="main-content">
        <!-- Upload Section -->
        <div class="upload-section" id="uploadArea">
            <div class="upload-icon">
                <i class="fas fa-file-pdf"></i>
            </div>
            <div class="upload-text">Drag & Drop Your PDF File Here</div>
            <div class="upload-hint">or click below to select a file</div>
            <button class="btn btn-primary" id="uploadBtn">
                <i class="fas fa-folder-open"></i> Select PDF File
            </button>
            <input type="file" id="pdf-upload" accept=".pdf">
            <div class="badges-container">
                <div class="badge-item"><i class="fas fa-bolt"></i> Fast Conversion</div>
                <div class="badge-item"><i class="fas fa-lock"></i> Secure (Local)</div>
                <div class="badge-item"><i class="fas fa-gem"></i> 100% Free</div>
            </div>
        </div>
        
        <!-- File Info Section -->
        <div class="file-info" id="fileInfo">
            <div class="file-details">
                <div class="file-icon">
                    <i class="fas fa-file-pdf"></i>
                </div>
                <div>
                    <div class="file-name" id="fileName"></div>
                </div>
            </div>
        </div>
        
        <!-- Conversion Section -->
        <div class="conversion-section" id="conversionSection">
            <button class="btn btn-primary" id="convertBtn">
                <i class="fas fa-file-excel"></i> Convert to Excel
            </button>
            
            <!-- Progress Bar -->
            <div class="progress-container" id="progressContainer">
                <div class="progress-bar" id="progressBar"></div>
                <div class="progress-text" id="progressText">0%</div>
            </div>
        </div>
        
        <!-- Messages -->
        <div class="message message-success" id="successMessage">
            <i class="fas fa-check-circle"></i> Conversion successful! Your Excel file is ready.
        </div>
        
        <div class="message message-error" id="errorMessage"></div>
        
        <!-- Action Buttons -->
        <div class="action-buttons" id="actionButtons">
            <button class="btn btn-secondary" id="resetBtn">
                <i class="fas fa-sync-alt"></i> Convert Another
            </button>
        </div>
    </div>
</div>

<!-- PDF.js library -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.min.js"></script>

<!-- SheetJS library -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.17.4/xlsx.full.min.js"></script>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/38.js');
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
$tool_slug = 'pdf-to-excel';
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