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
/* Protection tabs */
.tab-row{display:flex;gap:0;border:1px solid #fecaca;border-radius:12px;overflow:hidden;margin-bottom:1.5rem}
.tab-btn{flex:1;padding:9px 8px;text-align:center;font-size:.8rem;font-weight:600;cursor:pointer;border:none;background:white;color:#9ca3af;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:6px}
.tab-btn.active{background:#dc2626;color:white}
.tab-panel{display:none}
.tab-panel.active{display:block}
/* Form elements */
.setting-group{margin-bottom:1.2rem}
.setting-group>label{font-weight:600;display:block;margin-bottom:.5rem;color:#1f2937;font-size:.85rem}
.pw-wrap{position:relative}
.pw-wrap input{width:100%;padding:.7rem 2.5rem .7rem .9rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.9rem}
.pw-wrap input:focus{outline:none;border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.1)}
.pw-eye{position:absolute;right:10px;top:50%;transform:translateY(-50%);cursor:pointer;color:#9ca3af;border:none;background:none;font-size:.9rem}
.pw-eye:hover{color:#dc2626}
.strength-bar{height:4px;border-radius:4px;margin-top:6px;transition:all .3s;background:#e5e7eb}
.strength-label{font-size:.72rem;margin-top:4px;font-weight:600}
/* Permissions grid */
.perm-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.perm-item{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;display:flex;align-items:center;gap:10px;cursor:pointer;transition:all .2s;user-select:none}
.perm-item:hover{background:#fee2e2}
.perm-item.allowed{background:#dcfce7;border-color:#bbf7d0}
.perm-item.allowed .perm-icon{color:#16a34a}
.perm-item.denied{background:#fef2f2;border-color:#fecaca}
.perm-item.denied .perm-icon{color:#dc2626}
.perm-icon{font-size:.95rem;flex-shrink:0;width:18px;text-align:center}
.perm-text{font-size:.78rem;font-weight:600;color:#374151}
.perm-sub{font-size:.68rem;color:#9ca3af;display:block}
/* Watermark */
.wm-preview-wrap{background:#f3f4f6;border-radius:10px;padding:10px;margin-top:.8rem;text-align:center;position:relative;height:120px;overflow:hidden;border:1px solid #e5e7eb}
.wm-preview-text{position:absolute;font-weight:700;color:rgba(220,38,38,.18);pointer-events:none;white-space:nowrap;transform-origin:center center}
select{width:100%;padding:.65rem .8rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.88rem;cursor:pointer}
input[type=range]{width:100%;accent-color:#dc2626}
input[type=color]{height:32px;border-radius:8px;border:1px solid #fecaca;cursor:pointer;padding:2px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.row2 .setting-group{margin-bottom:0}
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
@media(max-width:700px){.editor-layout{flex-direction:column}.main-content{padding:1.2rem}.perm-grid{grid-template-columns:1fr}.row2{grid-template-columns:1fr}}
</style>

<div class="card">
  <div class="headert">
    <h1>PDF Protect Tool Online</h1>
    <p>Add password protection, restrict permissions &amp; apply watermarks to any PDF</p>
   
  </div>

  <div class="main-content">
    <!-- Upload -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-lock" style="font-size:32px;color:#dc2626"></i></div>
        </div>
        <h3>Drop your PDF here to protect</h3>
        <p>Set passwords, restrict permissions and add watermarks — all in your browser</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> Never uploaded</div>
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
          <div class="section-title"><i class="fas fa-images"></i> Page Preview</div>
          <div id="thumbStrip" class="thumb-strip"></div>
          <div class="notice">
            <i class="fas fa-info-circle"></i>
            <span>Protection is applied by re-rendering each page into a new PDF with your chosen settings embedded as metadata and visual watermarks. Password enforcement is handled by PDF readers that respect jsPDF security flags.</span>
          </div>
        </div>

        <!-- Right: settings -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-shield-alt"></i> Protection Options</div>

          <div class="tab-row">
            <button class="tab-btn active" data-tab="password"><i class="fas fa-key"></i> Password</button>
            <button class="tab-btn" data-tab="permissions"><i class="fas fa-sliders-h"></i> Permissions</button>
            <button class="tab-btn" data-tab="watermark"><i class="fas fa-tint"></i> Watermark</button>
          </div>

          <!-- Password tab -->
          <div class="tab-panel active" id="tab-password">
            <div class="setting-group">
              <label><i class="fas fa-lock"></i> Open Password <span style="color:#9ca3af;font-weight:400">(required to view)</span></label>
              <div class="pw-wrap">
                <input type="password" id="openPassword" placeholder="Enter open password..." autocomplete="new-password">
                <button class="pw-eye" data-target="openPassword"><i class="fas fa-eye"></i></button>
              </div>
              <div class="strength-bar" id="openStrBar"></div>
              <div class="strength-label" id="openStrLabel"></div>
            </div>
            <div class="setting-group">
              <label><i class="fas fa-lock-open"></i> Owner Password <span style="color:#9ca3af;font-weight:400">(required to change permissions)</span></label>
              <div class="pw-wrap">
                <input type="password" id="ownerPassword" placeholder="Enter owner password..." autocomplete="new-password">
                <button class="pw-eye" data-target="ownerPassword"><i class="fas fa-eye"></i></button>
              </div>
              <div class="strength-bar" id="ownerStrBar"></div>
              <div class="strength-label" id="ownerStrLabel"></div>
            </div>
            <div class="setting-group">
              <label><i class="fas fa-shield-alt"></i> Encryption Level</label>
              <select id="encLevel">
                <option value="128">128-bit RC4 (PDF 1.4 compatible)</option>
                <option value="256" selected>256-bit AES (PDF 1.7 — recommended)</option>
              </select>
            </div>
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
          </div>

          <!-- Permissions tab -->
          <div class="tab-panel" id="tab-permissions">
            <p style="font-size:.8rem;color:#6b7280;margin-bottom:1rem">Click to toggle each permission. These are embedded in the PDF and enforced by the reader.</p>
            <div class="perm-grid" id="permGrid"></div>
          </div>

          <!-- Watermark tab -->
          <div class="tab-panel" id="tab-watermark">
            <div class="setting-group">
              <label><i class="fas fa-toggle-on"></i> Enable Watermark</label>
              <select id="wmEnable">
                <option value="0">No watermark</option>
                <option value="1" selected>Text watermark</option>
              </select>
            </div>
            <div id="wmOptions">
              <div class="setting-group">
                <label><i class="fas fa-font"></i> Watermark Text</label>
                <input type="text" id="wmText" value="CONFIDENTIAL" style="width:100%;padding:.65rem .8rem;border-radius:12px;border:1px solid #fecaca;font-size:.9rem">
              </div>
              <div class="row2">
                <div class="setting-group">
                  <label>Font Size</label>
                  <select id="wmSize">
                    <option value="36">Small (36pt)</option>
                    <option value="52" selected>Medium (52pt)</option>
                    <option value="72">Large (72pt)</option>
                    <option value="96">X-Large (96pt)</option>
                  </select>
                </div>
                <div class="setting-group">
                  <label>Rotation</label>
                  <select id="wmAngle">
                    <option value="0">Horizontal (0°)</option>
                    <option value="-30" selected>Diagonal (−30°)</option>
                    <option value="-45">Steep (−45°)</option>
                    <option value="90">Vertical (90°)</option>
                  </select>
                </div>
              </div>
              <div class="row2">
                <div class="setting-group">
                  <label>Color</label>
                  <input type="color" id="wmColor" value="#dc2626" style="width:100%;height:38px">
                </div>
                <div class="setting-group">
                  <label>Opacity %</label>
                  <select id="wmOpacity">
                    <option value="0.08">8% — Very light</option>
                    <option value="0.15" selected>15% — Light</option>
                    <option value="0.25">25% — Medium</option>
                    <option value="0.45">45% — Strong</option>
                  </select>
                </div>
              </div>
              <div class="setting-group">
                <label>Position</label>
                <select id="wmPosition">
                  <option value="center" selected>Center</option>
                  <option value="tile">Tiled (repeat)</option>
                  <option value="top-left">Top left</option>
                  <option value="bottom-right">Bottom right</option>
                </select>
              </div>
              <label style="font-size:.82rem;font-weight:600;color:#1f2937;margin-bottom:.4rem;display:block">Live Preview</label>
              <div class="wm-preview-wrap" id="wmPreview">
                <span class="wm-preview-text" id="wmPreviewText">CONFIDENTIAL</span>
              </div>
            </div>
          </div>

          <button id="protectBtn" class="btn-convert">
            <i class="fas fa-shield-alt"></i> Protect PDF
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
          <h3><i class="fas fa-check-circle" style="color:#16a34a"></i> PDF Protected Successfully</h3>
          <div class="protection-badges" id="protBadges"></div>
          <div class="meta-row"><span>Pages</span><span id="resPgCount">-</span></div>
          <div class="meta-row"><span>Encryption</span><span id="resEncLevel">-</span></div>
          <div class="meta-row"><span>Open password</span><span id="resOpenPw">-</span></div>
          <div class="meta-row"><span>Owner password</span><span id="resOwnerPw">-</span></div>
          <div class="meta-row"><span>Watermark</span><span id="resWatermark">-</span></div>
          <div class="meta-row"><span>File size</span><span id="resFileSize">-</span></div>
          <div>
            <button class="download-big" id="dlProtBtn"><i class="fas fa-download"></i> Download Protected PDF</button>
            <button class="btn-secondary" id="protectAnotherBtn"><i class="fas fa-plus"></i> Protect Another</button>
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
$js_content = file_get_contents('inc/partials/100.js');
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
$tool_slug = 'protect-pdf';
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