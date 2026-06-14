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

<main class="main-content1" id="main-content">
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.12.313/pdf.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/docx@7.8.2/build/index.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>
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
.upload-area.drag-over{background:#fee2e2;border-color:#dc2626;transform:scale(.98)}
.upload-icon-wrapper{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:20px;margin-top:25px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#fee2e2;padding:6px 16px;border-radius:30px;color:#dc2626;font-size:.8rem;font-weight:600}

/* Progress bar inside upload */
.progress-container{width:100%;height:6px;background:rgba(220,38,38,.15);border-radius:3px;margin-top:1.5rem;overflow:hidden;display:none}
.progress-bar{height:100%;width:0;background:linear-gradient(to right,#dc2626,#f87171);transition:width .3s ease;border-radius:3px}

/* Editor layout */
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.sidebar{width:280px;flex-shrink:0;display:flex;flex-direction:column;gap:1rem}
.main-area{flex:1;min-width:300px}

/* File card */
.file-card{background:#fef2f2;border:1px solid #fecaca;border-radius:1.2rem;padding:1.1rem;display:flex;align-items:center;gap:12px}
.file-card-icon{background:#fee2e2;padding:12px 14px;border-radius:10px;flex-shrink:0}
.file-card-icon i{font-size:1.4rem;color:#dc2626}
.file-card-info{flex:1;min-width:0}
.file-card-name{font-size:.88rem;font-weight:700;color:#1f2937;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.file-card-meta{font-size:.72rem;color:#9ca3af;margin-top:2px}

/* Settings card */
.settings-card{background:#fef2f2;border-radius:1.4rem;padding:1.3rem}
.section-title{font-weight:700;font-size:1.05rem;color:#dc2626;margin-bottom:.9rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}
.setting-group{margin-bottom:.9rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
.setting-group select,.setting-group input[type=number]{width:100%;padding:.6rem .85rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.85rem;transition:border .2s}
.setting-group select:focus,.setting-group input:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.08)}
.margin-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.margin-grid .setting-group{margin-bottom:0}

/* Progress */
.progress-wrap{margin-top:.5rem}
.progress-label{font-size:.78rem;font-weight:600;color:#1f2937;margin-bottom:.35rem;display:flex;justify-content:space-between}
.progress-track{background:#fecaca;border-radius:999px;height:8px;overflow:hidden}
.progress-fill{background:#dc2626;height:8px;border-radius:999px;transition:width .35s ease;width:0%}
.progress-step{font-size:.72rem;color:#9ca3af;margin-top:4px}

/* Buttons */
.btn-convert{background:#dc2626;width:100%;padding:.9rem;border:none;border-radius:50px;font-size:.95rem;font-weight:bold;color:white;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:9px;margin-top:.4rem}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-preview{background:#1f2937;width:100%;padding:.85rem;border:none;border-radius:50px;font-size:.9rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:9px;margin-top:.4rem}
.btn-preview:hover:not(:disabled){background:#374151;transform:translateY(-1px)}
.btn-preview:disabled{background:#9ca3af;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1rem;border:1px solid #fecaca;border-radius:50px;font-size:.8rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:7px}
.btn-secondary:hover{background:#fee2e2}
.btn-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:.5rem}

/* Stats bar */
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500}

/* Notice */
.notice{border-radius:10px;padding:9px 13px;font-size:.76rem;margin-bottom:.8rem;display:flex;align-items:flex-start;gap:7px;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534}
.notice i{margin-top:2px;flex-shrink:0}

/* Preview area */
.preview-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:.8rem;flex-wrap:wrap;gap:8px}
.preview-box{background:#f9fafb;border:1px solid #e5e7eb;border-radius:1.1rem;overflow:hidden}
.preview-topbar{background:#1f2937;padding:8px 14px;display:flex;align-items:center;gap:8px}
.topbar-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
.topbar-title{font-size:.72rem;color:#9ca3af;margin-left:4px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* Page grid */
.page-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;padding:14px;max-height:520px;overflow-y:auto}
.page-card{background:white;border-radius:8px;border:2px solid #fecaca;overflow:hidden;cursor:pointer;transition:all .2s;position:relative;aspect-ratio:1/1.414}
.page-card:hover{border-color:#f87171;transform:translateY(-2px);box-shadow:0 4px 12px rgba(220,38,38,.15)}
.page-card.selected{border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.2)}
.page-card img{width:100%;height:100%;object-fit:contain;display:block;background:#f5f5f5}
.page-card .pg-label{position:absolute;bottom:6px;left:6px;background:rgba(0,0,0,.65);color:white;font-size:.65rem;padding:2px 7px;border-radius:4px}
.page-card .pg-check{position:absolute;top:7px;right:7px;width:18px;height:18px;accent-color:#dc2626;cursor:pointer;opacity:0;transition:opacity .2s}
.page-card:hover .pg-check,.page-card.selected .pg-check{opacity:1}

/* Select all row */
.select-row{display:flex;align-items:center;gap:8px;font-size:.8rem;color:#374151;font-weight:600;cursor:pointer}
.select-row input{accent-color:#dc2626;width:15px;height:15px;cursor:pointer}

/* Result */
.result-card{background:white;border:1px solid #fecaca;border-radius:1.3rem;padding:1.3rem;margin-top:1rem}
.result-card h3{font-size:.92rem;font-weight:700;color:#1f2937;margin-bottom:.8rem;display:flex;align-items:center;gap:7px}
.meta-row{display:flex;justify-content:space-between;font-size:.78rem;color:#6b7280;padding:4px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 22px;border-radius:30px;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}

/* Status */
.status-msg{padding:9px 14px;border-radius:10px;font-size:.8rem;font-weight:600;margin-bottom:.8rem;display:none}
.status-msg.info{background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.status-msg.success{background:#f0fdf4;border:1px solid #bbf7d0;color:#166534}
.status-msg.error{background:#fef2f2;border:1px solid #fecaca;color:#dc2626}

/* Placeholder */
.placeholder-box{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:380px;color:#9ca3af;text-align:center;padding:2rem;grid-column:1/-1}
.placeholder-box i{font-size:2.5rem;color:#fca5a5;margin-bottom:.8rem}
.placeholder-box p{font-size:.88rem}

/* Toast */
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9998;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.spinner{display:inline-block;width:13px;height:13px;border:2px solid rgba(255,255,255,.3);border-top-color:white;border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:760px){.editor-layout{flex-direction:column}.sidebar{width:100%}.main-content{padding:1.2rem}.header h1{font-size:1.3rem}.margin-grid{grid-template-columns:1fr}}
</style>

<div class="card">
  <div class="headert">
    <h1><i class="fas fa-file-pdf"></i> PDF to Word Converter</h1>
    <p>Convert PDF pages to high-quality Word documents • Select pages • Preserve layout</p>
   
  </div>

  <div class="main-content">
    <!-- Upload -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-arrow-right" style="font-size:24px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-file-word" style="font-size:36px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF file here</h3>
        <p>Supports .pdf files • Each page rendered and embedded into Word document</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> Never uploaded</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <div class="progress-container" id="uploadProgress">
          <div class="progress-bar" id="uploadBar"></div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <!-- Editor -->
    <div id="editorPanel" class="hidden">
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-weight-hanging"></i> <span id="fileSizeDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
        <span class="stats-item"><i class="fas fa-check-square"></i> <span id="selectedCountDisplay">0</span> selected</span>
      </div>

      <div class="editor-layout">
        <!-- Sidebar -->
        <div class="sidebar">
          <div class="file-card">
            <div class="file-card-icon"><i class="fas fa-file-pdf"></i></div>
            <div class="file-card-info">
              <div class="file-card-name" id="fileCardName">-</div>
              <div class="file-card-meta" id="fileCardMeta">-</div>
            </div>
          </div>

          <div class="settings-card">
            <div class="section-title"><i class="fas fa-sliders-h"></i> Document Settings</div>

            <div class="notice">
              <i class="fas fa-check-circle"></i>
              <span>Each selected PDF page is rendered as a high-res image and embedded into the Word document — layout preserved exactly.</span>
            </div>

            <div id="statusMsg" class="status-msg"></div>

            <div class="setting-group">
              <label><i class="fas fa-file"></i> Page Size</label>
              <select id="pageSize">
                <option value="A4">A4 (210 × 297 mm)</option>
                <option value="Letter">Letter (8.5 × 11 in)</option>
                <option value="Legal">Legal (8.5 × 14 in)</option>
                <option value="A5">A5 (148 × 210 mm)</option>
              </select>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-expand"></i> Orientation</label>
              <select id="pageOrientation">
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <div class="setting-group">
              <label><i class="fas fa-ruler-combined"></i> Margins (inches)</label>
              <div class="margin-grid">
                <div class="setting-group">
                  <label>Top</label>
                  <input type="number" id="marginTop" min="0" step="0.1" value="1">
                </div>
                <div class="setting-group">
                  <label>Right</label>
                  <input type="number" id="marginRight" min="0" step="0.1" value="1">
                </div>
                <div class="setting-group">
                  <label>Bottom</label>
                  <input type="number" id="marginBottom" min="0" step="0.1" value="1">
                </div>
                <div class="setting-group">
                  <label>Left</label>
                  <input type="number" id="marginLeft" min="0" step="0.1" value="1">
                </div>
              </div>
            </div>

            <!-- Progress -->
            <div class="progress-wrap">
              <div class="progress-label">
                <span>Progress</span><span id="progressPct">0%</span>
              </div>
              <div class="progress-track"><div class="progress-fill" id="progressFill"></div></div>
              <div class="progress-step" id="stepText">Idle</div>
            </div>

            <button class="btn-preview" id="previewBtn">
              <i class="fas fa-eye"></i> Preview PDF Pages
            </button>

            <button class="btn-convert" id="convertBtn" disabled>
              <i class="fas fa-file-word"></i> Convert to Word
            </button>

            <div class="btn-row">
              <button class="btn-secondary" id="resetBtn"><i class="fas fa-undo"></i> Reset</button>
              <button class="btn-secondary" id="addMoreBtn"><i class="fas fa-plus"></i> New File</button>
            </div>
          </div>
        </div>

        <!-- Preview area -->
        <div class="main-area">
          <div class="preview-header">
            <div class="section-title" style="margin-bottom:0">
              <i class="fas fa-th-large"></i> Page Thumbnails
              <span style="font-size:.75rem;color:#9ca3af;font-weight:400;margin-left:4px" id="thumbCountLabel"></span>
            </div>
            <div class="select-row" id="selectAllRow" style="display:none">
              <input type="checkbox" id="selectAllChk">
              <label for="selectAllChk">Select All</label>
            </div>
          </div>

          <div class="preview-box">
            <div class="preview-topbar">
              <div class="topbar-dot" style="background:#ef4444"></div>
              <div class="topbar-dot" style="background:#f59e0b"></div>
              <div class="topbar-dot" style="background:#22c55e"></div>
              <span class="topbar-title" id="previewTitle">No document loaded</span>
            </div>
            <div id="pageGrid" class="page-grid">
              <div class="placeholder-box">
                <i class="fas fa-file-pdf"></i>
                <p>Upload a PDF and click <strong>Preview PDF Pages</strong><br>to see thumbnails and select pages to convert</p>
              </div>
            </div>
          </div>

          <div style="margin-top:.5rem;font-size:.73rem;color:#9ca3af;text-align:right">
            <i class="fas fa-lock"></i> 100% client-side — your file never leaves your device
          </div>

          <div id="resultCard" class="result-card hidden">
            <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> Word Document Created</h3>
            <div class="meta-row"><span>Source file</span><span id="res_name">-</span></div>
            <div class="meta-row"><span>Pages converted</span><span id="res_pages">-</span></div>
            <div class="meta-row"><span>Page size</span><span id="res_size">-</span></div>
            <div class="meta-row"><span>Orientation</span><span id="res_orient">-</span></div>
            <div>
              <button class="download-big" id="dlBtn"><i class="fas fa-download"></i> Download DOCX</button>
              <button class="btn-secondary" id="convertAnotherBtn" style="margin-top:1rem"><i class="fas fa-plus"></i> Convert Another</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
 <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/61.js');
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
$tool_slug = 'pdf-to-word';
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