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
.upload-icon-wrapper{margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:15px;flex-wrap:wrap}
.btn-upload{background:#dc2626;border:none;padding:.8rem 2rem;border-radius:60px;font-size:1rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:10px;margin-top:15px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:20px;margin-top:25px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:8px;background:#fee2e2;padding:6px 16px;border-radius:30px;color:#dc2626;font-size:.8rem;font-weight:600}

/* ── Stats Bar ───────────────────────────────────────────────────────────── */
.stats-bar{background:#fee2e2;padding:10px 15px;border-radius:10px;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.stats-item{font-size:.82rem;color:#b91c1c;font-weight:500;display:flex;align-items:center;gap:5px}

/* ── Editor Layout ───────────────────────────────────────────────────────── */
.editor-layout{display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1rem}
.canvas-section{flex:2;min-width:300px}
.settings-section{flex:1;min-width:260px;background:#fef2f2;border-radius:1.5rem;padding:1.5rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* ── Toolbar / Page Nav ──────────────────────────────────────────────────── */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:1rem}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px}
.nav-btn:hover{background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.nav-btn.danger{background:#fff1f2;border-color:#fca5a5;color:#b91c1c}
.nav-btn.danger:hover{background:#fee2e2}
.nav-btn.active{background:#dc2626;color:white;border-color:#dc2626}
.page-info{font-size:.85rem;color:#6b7280;font-weight:500;padding:0 4px}
.sep{width:1px;height:24px;background:#fecaca;flex-shrink:0}

/* ── Canvas Wrapper ──────────────────────────────────────────────────────── */
.canvas-wrap{position:relative;background:#e5e7eb;border-radius:1rem;overflow:hidden;display:inline-block;max-width:100%;user-select:none}
.canvas-wrap.drawing{cursor:crosshair}
.canvas-wrap.selecting{cursor:default}
canvas{display:block;max-width:100%}

/* ── Redaction overlay ───────────────────────────────────────────────────── */
#redactOverlay{position:absolute;top:0;left:0;pointer-events:none;width:100%;height:100%}
.redact-rect{position:absolute;cursor:pointer;pointer-events:all}
.redact-rect .inner{position:absolute;inset:0;background:#1a1a1a;display:flex;align-items:center;justify-content:center;transition:opacity .15s}
.redact-rect:hover .inner{opacity:.85}
.redact-rect .delete-btn{position:absolute;top:-8px;right:-8px;width:20px;height:20px;background:#dc2626;border:2px solid white;border-radius:50%;display:none;align-items:center;justify-content:center;cursor:pointer;z-index:10;font-size:.55rem;color:white}
.redact-rect:hover .delete-btn{display:flex}
/* Drawing ghost */
#drawGhost{position:absolute;border:2px dashed #dc2626;background:rgba(220,38,38,.18);pointer-events:none;display:none}

/* ── Redaction info ──────────────────────────────────────────────────────── */
.redact-count-badge{display:inline-flex;align-items:center;gap:6px;background:#fee2e2;border:1px solid #fecaca;border-radius:20px;padding:4px 12px;font-size:.75rem;font-weight:700;color:#dc2626;margin-bottom:.8rem}

/* ── Settings ────────────────────────────────────────────────────────────── */
.setting-group{margin-bottom:1rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.88rem}
.color-row{display:flex;gap:8px;flex-wrap:wrap}
.color-swatch{width:28px;height:28px;border-radius:6px;cursor:pointer;border:3px solid transparent;transition:all .15s;flex-shrink:0}
.color-swatch.active{border-color:#dc2626;transform:scale(1.15)}

.action-btn{display:flex;align-items:center;gap:10px;width:100%;padding:.7rem 1rem;border-radius:12px;border:1px solid #fecaca;background:white;font-size:.84rem;font-weight:600;color:#374151;cursor:pointer;transition:all .2s;margin-bottom:.55rem}
.action-btn:hover{background:#fee2e2;border-color:#f87171;color:#dc2626}
.action-btn i{color:#dc2626;width:16px;text-align:center}
.action-btn .action-label{flex:1;text-align:left}
.action-btn .action-hint{font-size:.72rem;color:#9ca3af;font-weight:400}

.btn-convert{background:#dc2626;width:100%;padding:.9rem;border:none;border-radius:50px;font-size:1rem;font-weight:bold;color:white;margin-top:.5rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.btn-convert:hover:not(:disabled){background:#b91c1c;transform:translateY(-2px)}
.btn-convert:disabled{background:#fca5a5;cursor:not-allowed;transform:none}
.btn-secondary{background:#fef2f2;color:#dc2626;padding:.6rem 1.1rem;border:1px solid #fecaca;border-radius:50px;font-size:.83rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:7px;width:100%;justify-content:center;margin-top:.7rem}
.btn-secondary:hover{background:#fee2e2}

/* ── Progress ────────────────────────────────────────────────────────────── */
.progress-wrapper{margin-top:1rem;background:#fee2e2;border-radius:1rem;padding:1rem;text-align:center}
.progress-circle{width:56px;height:56px;position:relative;margin:12px auto}
.progress-circle svg{transform:rotate(-90deg)}
.progress-circle circle{fill:none;stroke-width:4}
.progress-circle .bg{stroke:#fecaca}
.progress-circle .fill{stroke:#dc2626;stroke-dasharray:163.36;stroke-dashoffset:163.36;transition:stroke-dashoffset .3s ease}
.progress-text-circle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.75rem;font-weight:bold;color:#dc2626}
.progress-text{margin-top:8px;font-weight:600;color:#b91c1c;font-size:.82rem;text-align:center}

/* ── Toast ───────────────────────────────────────────────────────────────── */
.toast-message{position:fixed;bottom:30px;right:30px;background:#1f2937;color:white;padding:12px 24px;border-radius:60px;z-index:9999;display:flex;align-items:center;gap:10px;font-size:.9rem;box-shadow:0 10px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(100px)}to{opacity:1;transform:translateX(0)}}

/* ── Divider / utils ─────────────────────────────────────────────────────── */
.divider{height:1px;background:#fee2e2;margin:.7rem 0}
.hidden{display:none!important}
.mode-hint{font-size:.75rem;color:#9ca3af;margin-bottom:.8rem;display:flex;align-items:center;gap:6px;background:#f9fafb;border-radius:8px;padding:6px 10px}

/* ── Responsive ──────────────────────────────────────────────────────────── */
@media(max-width:720px){
  .editor-layout{flex-direction:column}
  .main-content{padding:1rem}
  .header h1{font-size:1.3rem}
}
</style>

<div class="card">

  <!-- ── Header ── -->
  <div class="headert">
    <h1>PDF Redact Online Tool</h1>
    <p>Draw black redaction boxes over sensitive content • Export a permanently redacted PDF</p>
    
  </div>

  <div class="main-content">

    <!-- ── Upload Area ── -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-eraser" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3 style="font-size:1.2rem;color:#1f2937;margin-bottom:.4rem">Drop your PDF here to redact</h3>
        <p style="color:#6b7280;font-size:.9rem">Draw boxes over sensitive content on each page, then export a clean redacted PDF</p>
        <button id="selectFilesBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
        <div class="badges-container">
          <div class="badge-item"><i class="fas fa-lock"></i> 100% Private</div>
          <div class="badge-item"><i class="fas fa-bolt"></i> Instant</div>
          <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
        </div>
        <input type="file" id="fileInput" accept=".pdf" style="display:none">
      </div>
    </div>

    <!-- ── Editor Panel ── -->
    <div id="editorPanel" class="hidden">

      <!-- Stats Bar -->
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
        <span class="stats-item"><i class="fas fa-eraser"></i> <span id="totalRedactDisplay">0</span> redactions total</span>
        <span class="stats-item"><i class="fas fa-file-alt"></i> <span id="pagesWithRedact">0</span> pages redacted</span>
      </div>

      <div class="editor-layout">

        <!-- ── Canvas / Drawing Area ── -->
        <div class="canvas-section">

          <!-- Page Navigation -->
          <div class="toolbar">
            <button class="nav-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
            <span class="page-info">Page <span id="curPageNum">1</span> of <span id="totalPagesEl">1</span></span>
            <button class="nav-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
            <div class="sep"></div>
            <button class="nav-btn active" id="drawModeBtn"><i class="fas fa-paint-brush"></i> Draw</button>
            <div class="sep"></div>
            <button class="nav-btn danger" id="clearPageBtn"><i class="fas fa-trash-alt"></i> Clear Page</button>
          </div>

          <!-- Mode hint -->
          <div class="mode-hint" id="modeHint">
            <i class="fas fa-info-circle" style="color:#dc2626"></i>
            <span id="modeHintText">Draw mode: drag to draw a redaction box on the page</span>
          </div>

          <!-- Canvas -->
          <div class="canvas-wrap drawing" id="canvasWrap">
            <canvas id="pageCanvas"></canvas>
            <div id="redactOverlay"></div>
            <div id="drawGhost"></div>
          </div>

          <!-- Page redaction count -->
          <div style="margin-top:.6rem">
            <span class="redact-count-badge">
              <i class="fas fa-eraser"></i>
              <span id="pageRedactCount">0 redactions on this page</span>
            </span>
          </div>
        </div>

        <!-- ── Settings Sidebar ── -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-sliders-h"></i> Redaction Settings</div>

          <!-- Redact color -->
          <div class="setting-group">
            <label><i class="fas fa-palette"></i> Redaction Color</label>
            <div class="color-row" id="colorRow">
              <div class="color-swatch active" data-color="#1a1a1a" style="background:#1a1a1a" title="Black"></div>
              <div class="color-swatch" data-color="#dc2626" style="background:#dc2626" title="Red"></div>
              <div class="color-swatch" data-color="#1d4ed8" style="background:#1d4ed8" title="Blue"></div>
              <div class="color-swatch" data-color="#15803d" style="background:#15803d" title="Green"></div>
              <div class="color-swatch" data-color="#6d28d9" style="background:#6d28d9" title="Purple"></div>
              <div class="color-swatch" data-color="#ffffff" style="background:#ffffff;border:1px solid #e5e7eb" title="White"></div>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Page actions -->
          <div class="setting-group">
            <label><i class="fas fa-file-alt"></i> Page Actions</label>
            <button class="action-btn" id="copyToAllBtn">
              <i class="fas fa-copy"></i>
              <span class="action-label">Apply to All Pages</span>
              <span class="action-hint">Clone this page's boxes</span>
            </button>
            <button class="action-btn" id="clearPageBtn2">
              <i class="fas fa-times-circle"></i>
              <span class="action-label">Clear This Page</span>
              <span class="action-hint">Remove all redactions</span>
            </button>
            <button class="action-btn danger" id="clearAllBtn" style="border-color:#fca5a5">
              <i class="fas fa-trash" style="color:#b91c1c"></i>
              <span class="action-label" style="color:#b91c1c">Clear All Pages</span>
              <span class="action-hint">Remove every redaction</span>
            </button>
          </div>

          <div class="divider"></div>

          <!-- Output settings -->
          <div class="setting-group">
            <label><i class="fas fa-expand"></i> Render Scale</label>
            <select id="scaleSelect">
              <option value="1.5">Standard (1.5×)</option>
              <option value="2" selected>High (2×)</option>
              <option value="3">Ultra (3×)</option>
            </select>
          </div>
          <div class="setting-group">
            <label><i class="fas fa-compress-arrows-alt"></i> Output Quality</label>
            <select id="qualitySelect">
              <option value="0.95" selected>Best (95%)</option>
              <option value="0.85">High (85%)</option>
              <option value="0.75">Standard (75%)</option>
            </select>
          </div>

          <!-- Export -->
          <button id="exportBtn" class="btn-convert">
            <i class="fas fa-file-export"></i> Export Redacted PDF
          </button>

          <!-- Progress -->
          <div id="progressArea" class="progress-wrapper hidden">
            <div class="progress-circle">
              <svg width="56" height="56">
                <circle class="bg" cx="28" cy="28" r="24"/>
                <circle class="fill" cx="28" cy="28" r="24"/>
              </svg>
              <div id="progressPercent" class="progress-text-circle">0%</div>
            </div>
            <div id="progressMsg" class="progress-text">Processing…</div>
          </div>

          <!-- Redact Another -->
          <button id="redactAnotherBtn" class="btn-secondary hidden">
            <i class="fas fa-plus"></i> Redact Another PDF
          </button>
        </div>

      </div>
    </div>

  </div>
</div>

<!-- ── Libraries ── -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
   
   
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/101.js');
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
$tool_slug = 'redact-pdf';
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