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
  
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>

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
        .upload-area.drag-over { background:#ede9fe; border-color:#7c3aed; transform:scale(0.98); }
        .upload-icon-wrapper { margin-bottom:1.5rem; display:flex; align-items:center; justify-content:center; gap:15px; flex-wrap:wrap; }
        
        .btn-upload { background:#dc2626; border:none; padding:0.8rem 2rem; border-radius:60px; font-size:1.05rem; font-weight:600; color:white; cursor:pointer; }
        .btn-upload:hover { background:#333; transform:translateY(-2px); }
        .editor-layout { display:flex; flex-wrap:wrap; gap:2rem; margin-top:1rem; }
        .files-section { flex:2; min-width:300px; }
        .settings-section { flex:1.3; min-width:280px; background:#f3e8ff; border-radius:1.5rem; padding:1.8rem; height:fit-content; position:sticky; top:1rem; }
        .section-title { font-weight:700; font-size:1.35rem; color:#7c3aed; margin-bottom:1.2rem; display:flex; align-items:center; gap:8px; }
        .file-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:1rem; }
        .file-card { background:white; border-radius:1rem; box-shadow:0 6px 12px rgba(0,0,0,0.08); overflow:hidden; }
        .preview-area { height:140px; background:#f3e8ff; display:flex; align-items:center; justify-content:center; }
        .delete-file { background:#fee2e2; border:none; padding:6px 12px; border-radius:30px; color:#dc2626; cursor:pointer; }
        .add-more-btn { background:#ede9fe; border:2px dashed #7c3aed; padding:1rem; border-radius:1rem; text-align:center; color:#7c3aed; font-weight:600; cursor:pointer; margin-top:1rem; }
        .btn-convert { background:#dc2626; width:100%; padding:1rem; border:none; border-radius:50px; font-size:1.1rem; font-weight:bold; color:white; margin-top:1.5rem; cursor:pointer; }
        .btn-convert:disabled { background:#c4b5fd; cursor:not-allowed; }
        .progress-wrapper { margin-top:1.5rem; background:#ede9fe; border-radius:1rem; padding:1rem; }
        .progress-fill { height:12px; background:#7c3aed; width:0%; border-radius:40px; transition:width 0.4s ease; }
        .toast-message { position:fixed; bottom:30px; right:30px; background:#1f2937; color:white; padding:12px 24px; border-radius:60px; z-index:1000; }
        .hidden { display:none; }
    </style>

<div class="card">
    <div class="headert">
        <h1>ODS to PDF Converter</h1>
        <p>Professional Receipt-Style PDF • Exact layout • No text cutting</p>
    </div>

    <div class="main-content">
        <div id="uploadAreaWrapper">
            <div id="dropZone" class="upload-area">
                <div class="upload-icon-wrapper">
                    <div class="icon-box"><i class="fas fa-file-excel" style="font-size:36px;color:#7c3aed;"></i></div>
                    <div class="icon-box"><i class="fas fa-arrow-right" style="font-size:24px;color:#333;"></i></div>
                    <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626;"></i></div>
                </div>
                <h3>Drop ODS files here</h3>
                <p>Supports .ods – Generates perfect receipt PDF</p>
                <button id="selectFilesBtn" class="btn-upload">
                    <i class="fas fa-folder-open"></i> Choose ODS File(s)
                </button>
                <input type="file" id="fileInput" multiple accept=".ods" style="display:none;">
            </div>
        </div>

        <div id="editorPanel" class="hidden">
            <div class="editor-layout">
                <div class="files-section">
                    <div class="section-title"><i class="fas fa-file-excel"></i> Your ODS Files</div>
                    <div id="fileGridContainer" class="file-grid"></div>
                    <div id="addMoreBtn" class="add-more-btn">
                        <i class="fas fa-plus-circle"></i> Add more ODS files
                    </div>
                </div>

                <div class="settings-section">
                    <div class="section-title"><i class="fas fa-sliders-h"></i> PDF Settings</div>
                    <select id="pageSizeSelect" style="width:100%;padding:0.7rem;margin-bottom:1rem;border-radius:12px;">
                        <option value="a4" selected>A4 (Perfect for receipts)</option>
                        <option value="letter">Letter</option>
                    </select>
                    <select id="orientationSelect" style="width:100%;padding:0.7rem;margin-bottom:1rem;border-radius:12px;">
                        <option value="portrait" selected>Portrait</option>
                        <option value="landscape">Landscape</option>
                    </select>

                    <button id="convertBtn" class="btn-convert">
                        <i class="fas fa-file-pdf"></i> Convert to PDF
                    </button>

                    <div id="progressArea" class="progress-wrapper hidden">
                        <div style="background:#ddd6fe;border-radius:40px;height:12px;overflow:hidden;">
                            <div id="progressFill" class="progress-fill"></div>
                        </div>
                        <div id="progressMsg" style="margin-top:10px;font-weight:600;color:#6d28d9;">Creating perfect receipt PDF...</div>
                    </div>

                    <button id="convertAnotherBtn" class="btn-convert hidden" style="background:#6b7280;margin-top:12px;">
                        Convert Another Set
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
<script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/21.js');
echo $js_content;
?>
</script>
    </main> 
   <?php
// Get tool content from database
$tool_slug = 'ods-to-pdf';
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