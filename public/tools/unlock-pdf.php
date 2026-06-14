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
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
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
/* Editor */
.editor-layout{display:flex;flex-wrap:wrap;gap:2rem;margin-top:1rem}
.info-section{flex:1.2;min-width:260px}
.settings-section{flex:1.8;min-width:300px}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1.5rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500}
/* File card */
.file-card{background:#fef2f2;border:1px solid #fecaca;border-radius:1.2rem;padding:1.2rem;display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem}
.file-icon{background:#fee2e2;padding:14px;border-radius:12px;flex-shrink:0}
.file-icon i{font-size:28px;color:#dc2626}
.file-info h4{font-size:.95rem;font-weight:700;color:#1f2937;margin-bottom:3px}
.file-info p{font-size:.78rem;color:#6b7280}
/* Thumbnails */
.thumb-strip{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:1.5rem}
.thumb-item{width:70px;text-align:center}
.thumb-item img{width:70px;height:90px;object-fit:cover;border-radius:6px;border:1px solid #fecaca;display:block}
.thumb-item span{font-size:.65rem;color:#9ca3af;display:block;margin-top:3px}
/* Lock status */
.lock-status{border-radius:14px;padding:14px 16px;margin-bottom:1.5rem;display:flex;align-items:center;gap:12px;font-size:.85rem;font-weight:600}
.lock-status.locked{background:#fef2f2;border:1px solid #fecaca;color:#b91c1c}
.lock-status.unlocked{background:#dcfce7;border:1px solid #bbf7d0;color:#166534}
.lock-status i{font-size:1.3rem;flex-shrink:0}
/* Form elements */
.setting-group{margin-bottom:1.2rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.5rem;color:#1f2937;font-size:.85rem}
.pw-wrap{position:relative}
.pw-wrap input{width:100%;padding:.7rem 2.5rem .7rem .9rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.9rem}
.pw-wrap input:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.1)}
.pw-eye{position:absolute;right:10px;top:50%;transform:translateY(-50%);cursor:pointer;color:#9ca3af;border:none;background:none;font-size:.9rem}
.pw-eye:hover{color:#dc2626}
/* Options grid */
.option-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:1.2rem}
.option-item{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;display:flex;align-items:center;gap:10px;cursor:pointer;transition:all .2s;user-select:none}
.option-item:hover{background:#fee2e2}
.option-item.active{background:#dcfce7;border-color:#bbf7d0}
.option-item.active .opt-icon{color:#16a34a}
.opt-icon{font-size:.95rem;flex-shrink:0;width:18px;text-align:center;color:#dc2626}
.opt-text{font-size:.78rem;font-weight:600;color:#374151}
.opt-sub{font-size:.68rem;color:#9ca3af;display:block}
select{width:100%;padding:.65rem .8rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.88rem;cursor:pointer}
/* Action */
.btn-convert{background:#dc2626;width:100%;padding:1rem;border:none;border-radius:50px;font-size:1.05rem;font-weight:bold;color:white;margin-top:1rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.progress-wrapper{margin-top:1rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-circle{width:56px;height:56px;position:relative;margin:10px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.75rem;font-weight:bold;color:#dc2626}
.progress-text{margin-top:8px;font-weight:600;color:#b91c1c;font-size:.82rem;text-align:center}
/* Result */
.result-card{background:white;border:1px solid #fecaca;border-radius:1.5rem;padding:1.5rem;margin-top:1.5rem}
.result-card h3{font-size:1rem;font-weight:700;color:#1f2937;margin-bottom:1rem;display:flex;align-items:center;gap:8px}
.protection-badges{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:1rem}
.pbadge{padding:5px 12px;border-radius:20px;font-size:.75rem;font-weight:600;display:flex;align-items:center;gap:6px}
.pbadge-green{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}
.pbadge-blue{background:#dbeafe;color:#1e40af;border:1px solid #bfdbfe}
.pbadge-amber{background:#fef3c7;color:#92400e;border:1px solid #fde68a}
.pbadge-red{background:#fef2f2;color:#dc2626;border:1px solid #fecaca}
.meta-row{display:flex;justify-content:space-between;font-size:.8rem;color:#6b7280;padding:5px 0;border-bottom:1px solid #f3f4f6}
.meta-row span:last-child{font-weight:600;color:#1f2937}
.download-big{display:inline-flex;align-items:center;gap:8px;background:#dc2626;color:white;padding:10px 22px;border-radius:30px;font-size:.88rem;font-weight:600;cursor:pointer;transition:all .2s;margin-top:1rem;border:none}
.download-big:hover{background:#b91c1c}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.2rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:8px;margin-top:1rem;margin-left:10px}
.btn-secondary:hover{background:#fee2e2}
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
.hidden{display:none!important}
.notice{border-radius:10px;padding:10px 14px;font-size:.78rem;margin-bottom:1rem;display:flex;align-items:flex-start;gap:8px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.notice i{margin-top:2px;flex-shrink:0}
.notice-warn{background:#fffbeb;border:1px solid #fde68a;color:#92400e}
/* Tab row */
.tab-row{display:flex;gap:0;border:1px solid #fecaca;border-radius:12px;overflow:hidden;margin-bottom:1.5rem}
.tab-btn{flex:1;padding:9px 8px;text-align:center;font-size:.8rem;font-weight:600;cursor:pointer;border:none;background:white;color:#9ca3af;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:6px}
.tab-btn.active{background:#dc2626;color:white}
.tab-panel{display:none}
.tab-panel.active{display:block}
.pw-attempt-btn{background:#dc2626;border:none;padding:.55rem 1.1rem;border-radius:8px;color:white;font-size:.8rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;margin-top:8px;transition:all .2s}
.pw-attempt-btn:hover{background:#b91c1c}
.attempt-result{margin-top:8px;padding:8px 12px;border-radius:8px;font-size:.8rem;font-weight:600;display:none}
.attempt-result.success{background:#dcfce7;color:#166534;border:1px solid #bbf7d0;display:flex;align-items:center;gap:6px}
.attempt-result.fail{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;display:flex;align-items:center;gap:6px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.row2 .setting-group{margin-bottom:0}
@media(max-width:700px){.editor-layout{flex-direction:column}.main-content{padding:1.2rem}.option-grid{grid-template-columns:1fr}.row2{grid-template-columns:1fr}}
</style>
<div class="card">
  <div class="headert">
    <h1><i class="fas fa-unlock-alt"></i> Unlock PDF Documents Online</h1>
    <p>Remove passwords, restrictions &amp; re-export a fully accessible PDF</p>
  </div>

  <div class="main-content">
    <!-- Upload -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-unlock-alt" style="font-size:32px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF here to unlock</h3>
        <p>Remove passwords and restrictions</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> Secure</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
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
        <span class="stats-item" id="lockStatusBadge"></span>
      </div>

      <div class="editor-layout">
        <!-- Left: file info + thumbs -->
        <div class="info-section">
          <div class="file-card">
            <div class="file-icon"><i class="fas fa-file-pdf"></i></div>
            <div class="file-info">
              <h4 id="fileCardName">-</h4>
              <p id="fileCardMeta">-</p>
            </div>
          </div>

          <div id="lockStatusCard" class="lock-status locked">
            <i class="fas fa-lock"></i>
            <div>
              <div id="lockStatusTitle">Password Protected</div>
              <div style="font-size:.75rem;font-weight:400;margin-top:2px" id="lockStatusDesc">Enter the correct password to unlock this PDF.</div>
            </div>
          </div>

          <div class="section-title"><i class="fas fa-images"></i> Page Preview</div>
          <div id="thumbStrip" class="thumb-strip"></div>

          <div class="notice">
            <i class="fas fa-info-circle"></i>
            <span>This tool re-renders the PDF into a new, unrestricted file using your browser. The original file is never sent to any server. Password recovery is not possible — you must know the password to unlock a protected PDF.</span>
          </div>
          <div class="notice notice-warn">
            <i class="fas fa-exclamation-triangle"></i>
            <span>Only unlock PDFs you own or have permission to access. Bypassing protection on files you do not own may violate copyright or terms of use.</span>
          </div>
        </div>

        <!-- Right: unlock settings -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-unlock-alt"></i> Unlock Options</div>

          <div class="tab-row">
            <button class="tab-btn active" data-tab="password"><i class="fas fa-key"></i> Password</button>
            <button class="tab-btn" data-tab="output"><i class="fas fa-sliders-h"></i> Output</button>
          </div>

          <!-- Password tab -->
          <div class="tab-panel active" id="tab-password">
            <div class="notice" id="noPasswordNotice">
              <i class="fas fa-check-circle"></i>
              <span>This PDF does not appear to require a password to open. You can proceed directly to unlock and re-export it without restrictions.</span>
            </div>

            <div id="passwordFields">
              <div class="setting-group">
                <label><i class="fas fa-key"></i> PDF Password <span style="color:#9ca3af;font-weight:400">(required to open this PDF)</span></label>
                <div class="pw-wrap">
                  <input type="password" id="pdfPassword" placeholder="Enter PDF password..." autocomplete="current-password">
                  <button class="pw-eye" data-target="pdfPassword"><i class="fas fa-eye"></i></button>
                </div>
                <button class="pw-attempt-btn" id="verifyPwBtn"><i class="fas fa-check"></i> Verify Password</button>
                <div class="attempt-result" id="attemptResult"></div>
              </div>
            </div>

            <div class="setting-group" style="margin-top:.5rem">
              <label><i class="fas fa-info-circle"></i> Protection detected</label>
              <div class="option-grid" id="detectedFeatures">
                <div class="option-item" id="feat-open"><span class="opt-icon"><i class="fas fa-lock"></i></span><div><span class="opt-text">Open Password</span><span class="opt-sub">Required to view</span></div></div>
                <div class="option-item" id="feat-owner"><span class="opt-icon"><i class="fas fa-user-lock"></i></span><div><span class="opt-text">Owner Password</span><span class="opt-sub">Restricts editing</span></div></div>
                <div class="option-item" id="feat-print"><span class="opt-icon"><i class="fas fa-print"></i></span><div><span class="opt-text">Print Restricted</span><span class="opt-sub">Printing disabled</span></div></div>
                <div class="option-item" id="feat-copy"><span class="opt-icon"><i class="fas fa-copy"></i></span><div><span class="opt-text">Copy Restricted</span><span class="opt-sub">Text copy disabled</span></div></div>
              </div>
            </div>
          </div>

          <!-- Output tab -->
          <div class="tab-panel" id="tab-output">
            <p style="font-size:.8rem;color:#6b7280;margin-bottom:1rem">Configure how the unlocked PDF is re-exported.</p>
            <div class="row2">
              <div class="setting-group">
                <label><i class="fas fa-expand"></i> Render Scale</label>
                <select id="scaleSelect">
                  <option value="1.5">Standard (1.5×)</option>
                  <option value="2" selected>High (2×)</option>
                  <option value="3">Ultra (3×)</option>
                </select>
              </div>
              <div class="setting-group">
                <label><i class="fas fa-compress-arrows-alt"></i> Quality</label>
                <select id="qualitySelect">
                  <option value="0.95" selected>Best (95%)</option>
                  <option value="0.85">High (85%)</option>
                  <option value="0.75">Good (75%)</option>
                </select>
              </div>
            </div>
            <div class="setting-group">
              <label><i class="fas fa-file-export"></i> Output Format</label>
              <select id="outputFormat">
                <option value="pdf">PDF — standard (recommended)</option>
                <option value="pdf-flat">PDF — flattened pages (image-based)</option>
              </select>
            </div>
            <div class="notice">
              <i class="fas fa-info-circle"></i>
              <span>The output PDF will have no passwords, no restrictions, and all permissions enabled. All pages are re-rendered from the original content.</span>
            </div>
          </div>

          <button id="unlockBtn" class="btn-convert">
            <i class="fas fa-unlock-alt"></i> Unlock PDF
          </button>

          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="56" height="56">
                <circle class="bg" cx="28" cy="28" r="24"/>
                <circle class="fill" cx="28" cy="28" r="24"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Processing...</div>
          </div>
        </div>
      </div>

      <!-- Result -->
      <div id="resultSection" class="hidden">
        <div class="result-card">
          <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> PDF Unlocked Successfully</h3>
          <div class="protection-badges" id="unlockBadges"></div>
          <div class="meta-row"><span>Pages</span><span id="resPgCount">-</span></div>
          <div class="meta-row"><span>Original protection</span><span id="resProtection">-</span></div>
          <div class="meta-row"><span>Password used</span><span id="resPassword">-</span></div>
          <div class="meta-row"><span>Render scale</span><span id="resScale">-</span></div>
          <div class="meta-row"><span>Output size</span><span id="resFileSize">-</span></div>
          <div>
            <button class="download-big" id="dlUnlockBtn"><i class="fas fa-download"></i> Download Unlocked PDF</button>
            <button class="btn-secondary" id="unlockAnotherBtn"><i class="fas fa-plus"></i> Unlock Another</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/107.js');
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
$tool_slug = 'unlock-pdf';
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