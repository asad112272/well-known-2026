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
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<style>
/* ── Container ───────────────────────────────────────────────────────────── */
.app{max-width:90%;width:100%;background:white;border-radius:2rem;box-shadow:0 20px 40px rgba(220,38,38,.15);overflow:hidden;display:flex;flex-direction:column; margin:50px auto;}

/* ── Header ──────────────────────────────────────────────────────────────── */
.headert{background:#dc2626;padding:1rem 1.5rem;color:white;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.headert-title{display:flex;align-items:center;gap:10px;flex:1}
.headert-title h1{font-size:1.4rem;font-weight:700}
.headert-title p{font-size:.8rem;opacity:.85;margin-top:2px}
.headert-badges{display:flex;gap:6px;flex-wrap:wrap}
.hbadge{background:rgba(255,255,255,.2);padding:3px 10px;border-radius:20px;font-size:.68rem;font-weight:500}

/* ── Upload ──────────────────────────────────────────────────────────────── */
.upload-wrap{padding:2rem}
.upload-area{background:#fef2f2;border:3px dashed #f87171;border-radius:2rem;padding:3rem 2rem;text-align:center;cursor:pointer;transition:all .3s;display:flex;flex-direction:column;align-items:center}
.upload-area.drag-over{background:#fee2e2;border-color:#dc2626;transform:scale(.98)}
.upload-icon-wrapper{margin-bottom:1.2rem;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
.icon-box{background:#fee2e2;padding:18px;border-radius:50px;box-shadow:0 6px 18px rgba(220,38,38,.15)}
.btn-upload{background:#dc2626;border:none;padding:.75rem 1.8rem;border-radius:60px;font-size:.95rem;font-weight:600;color:white;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:9px;margin-top:12px}
.btn-upload:hover{background:#b91c1c;transform:translateY(-2px)}
.badges-container{display:flex;justify-content:center;gap:16px;margin-top:20px;flex-wrap:wrap}
.badge-item{display:flex;align-items:center;gap:7px;background:#fee2e2;padding:5px 14px;border-radius:30px;color:#dc2626;font-size:.78rem;font-weight:600}

/* ── Editor Layout ───────────────────────────────────────────────────────── */
.editor-wrap{display:flex;flex:1;overflow:hidden}

/* ── Left Toolbar ────────────────────────────────────────────────────────── */
.left-toolbar{width:64px;background:#1f2937;display:flex;flex-direction:column;align-items:center;padding:.6rem 0;gap:4px;flex-shrink:0}
.tool-btn{width:44px;height:44px;border-radius:10px;border:none;background:transparent;color:#9ca3af;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:.95rem;transition:all .2s;position:relative}
.tool-btn:hover{background:rgba(255,255,255,.1);color:white}
.tool-btn.active{background:#dc2626;color:white}
.tool-btn[data-tip]::after{content:attr(data-tip);position:absolute;left:54px;top:50%;transform:translateY(-50%);background:#1f2937;color:white;padding:4px 8px;border-radius:6px;font-size:.7rem;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .2s;z-index:100}
.tool-btn:hover[data-tip]::after{opacity:1}
.tool-sep{width:32px;height:1px;background:rgba(255,255,255,.1);margin:4px 0}

/* ── Canvas Area ─────────────────────────────────────────────────────────── */
.canvas-area{flex:1;background:#525659;overflow:auto;display:flex;flex-direction:column;align-items:center;padding:20px;gap:16px;position:relative}
.page-container{position:relative;flex-shrink:0;box-shadow:0 4px 20px rgba(0,0,0,.4)}
.page-container canvas.pdf-canvas{display:block}
.page-container canvas.draw-canvas{position:absolute;top:0;left:0;pointer-events:none}
.page-container canvas.draw-canvas.active{pointer-events:all}
#overlayDiv{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none}
.annotation{position:absolute;pointer-events:all}

/* ── Page nav bar ────────────────────────────────────────────────────────── */
.page-nav-bar{background:#374151;padding:.5rem 1rem;display:flex;align-items:center;gap:8px;justify-content:center;flex-shrink:0;flex-wrap:wrap}
.pnb-btn{background:rgba(255,255,255,.1);border:none;color:#d1d5db;padding:5px 12px;border-radius:6px;font-size:.8rem;font-weight:600;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:6px}
.pnb-btn:hover:not(:disabled){background:rgba(255,255,255,.2);color:white}
.pnb-btn:disabled{opacity:.4;cursor:not-allowed}
.pnb-info{color:#d1d5db;font-size:.82rem;font-weight:500;padding:0 6px}
.zoom-val{color:#dc2626;font-weight:700;min-width:44px;text-align:center;font-size:.82rem}

/* ── Right Panel ─────────────────────────────────────────────────────────── */
.right-panel{width:240px;background:#f9fafb;border-left:1px solid #e5e7eb;display:flex;flex-direction:column;flex-shrink:0;overflow-y:auto}
.rp-section{padding:.9rem;border-bottom:1px solid #e5e7eb}
.rp-title{font-size:.73rem;font-weight:700;color:#dc2626;text-transform:uppercase;letter-spacing:.06em;margin-bottom:.6rem;display:flex;align-items:center;gap:6px}
.rp-title i{font-size:.7rem}
.ctrl-label{font-size:.72rem;font-weight:600;color:#6b7280;display:block;margin-bottom:3px}
.rp-row{margin-bottom:.55rem}
input[type=color]{width:32px;height:28px;border-radius:6px;border:2px solid #e5e7eb;cursor:pointer;padding:1px}
select.rp-select,input.rp-input{width:100%;padding:.4rem .6rem;border-radius:8px;border:1px solid #e5e7eb;font-size:.8rem;outline:none;background:white}
select.rp-select:focus,input.rp-input:focus{border-color:#dc2626}
input[type=range]{width:100%;accent-color:#dc2626}
.val-display{font-size:.75rem;font-weight:700;color:#dc2626;min-width:28px;text-align:right}
.range-row{display:flex;align-items:center;gap:6px}
.rp-btn{width:100%;padding:.45rem;border-radius:8px;border:1px solid #fecaca;background:white;font-size:.78rem;font-weight:600;color:#dc2626;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:6px;margin-bottom:.35rem}
.rp-btn:hover{background:#fef2f2;border-color:#f87171}
.rp-btn.danger{border-color:#fca5a5;color:#b91c1c}
.rp-btn.danger:hover{background:#fff1f2}
.rp-btn.primary{background:#dc2626;border-color:#dc2626;color:white}
.rp-btn.primary:hover{background:#b91c1c}
.color-row{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.csw{width:22px;height:22px;border-radius:5px;cursor:pointer;border:2px solid transparent;transition:all .15s;flex-shrink:0}
.csw.active{border-color:#dc2626;transform:scale(1.15)}
.csw.white-sw{border:2px solid #e5e7eb}
.csw.white-sw.active{border-color:#dc2626}
.shape-row{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.shape-chip{padding:5px;border-radius:7px;border:1.5px solid #e5e7eb;background:white;font-size:.72rem;font-weight:600;color:#374151;cursor:pointer;transition:all .2s;text-align:center;display:flex;align-items:center;justify-content:center;gap:4px}
.shape-chip:hover{border-color:#f87171;background:#fef2f2;color:#dc2626}
.shape-chip.active{border-color:#dc2626;background:#fef2f2;color:#dc2626}

/* ── Text annotation overlay ─────────────────────────────────────────────── */
.text-ann{position:absolute;border:1px dashed rgba(220,38,38,.5);padding:2px;cursor:move;min-width:40px;min-height:20px;line-height:1.4;outline:none;white-space:pre-wrap;word-break:break-word}
.text-ann.selected{border:2px solid #dc2626}
.text-ann-del{position:absolute;top:-10px;right:-10px;width:18px;height:18px;background:#dc2626;border:2px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:.55rem;color:white;z-index:10;display:none}
.text-ann:hover .text-ann-del,.text-ann.selected .text-ann-del{display:flex}

/* ── Shape overlay ───────────────────────────────────────────────────────── */
.shape-ann{position:absolute;cursor:move;pointer-events:all}
.shape-ann.selected{outline:2px dashed #dc2626;outline-offset:2px}
.shape-resize-handle{position:absolute;bottom:-5px;right:-5px;width:12px;height:12px;background:#dc2626;border:2px solid white;border-radius:2px;cursor:se-resize;z-index:10}

/* ── Image ann ───────────────────────────────────────────────────────────── */
.image-ann{position:absolute;cursor:move;pointer-events:all;border:1px dashed transparent}
.image-ann.selected{border-color:#dc2626}
.image-ann img{width:100%;height:100%;display:block;object-fit:contain;pointer-events:none}

/* ── Highlight ───────────────────────────────────────────────────────────── */
.highlight-ann{position:absolute;cursor:pointer;mix-blend-mode:multiply;pointer-events:all;border-radius:2px}

/* ── Toast ───────────────────────────────────────────────────────────────── */
.toast-message{position:fixed;bottom:24px;right:24px;background:#1f2937;color:white;padding:10px 20px;border-radius:50px;z-index:9999;display:flex;align-items:center;gap:8px;font-size:.85rem;box-shadow:0 8px 20px rgba(0,0,0,.2);animation:slideIn .3s ease}
@keyframes slideIn{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}

/* ── Progress ────────────────────────────────────────────────────────────── */
.progress-bar-track{background:#fecaca;border-radius:20px;height:7px;overflow:hidden;margin:6px 0}
.progress-bar-fill{height:100%;background:#dc2626;border-radius:20px;transition:width .3s;width:0}
.prog-wrap{padding:.8rem;background:#fee2e2;border-radius:.8rem;margin:.5rem}
.prog-pct{font-size:.8rem;font-weight:700;color:#dc2626;text-align:center}
.prog-msg{font-size:.72rem;color:#b91c1c;text-align:center;margin-top:2px}

.hidden{display:none!important}
@media(max-width:900px){.right-panel{width:200px}.left-toolbar{width:52px}.tool-btn{width:38px;height:38px}}
@media(max-width:680px){.right-panel{display:none}}
</style>

<div class="app" id="app">

  <!-- ── Header ── -->
  <div class="headert">
    <div class="headert-title">
      <i class="fas fa-pen-nib" style="font-size:1.3rem"></i>
      <div>
        <h1>PDF Editor</h1>
        <p id="headerFileName">No file loaded</p>
      </div>
    </div>
    <div class="headert-badges">
      <span class="hbadge"><i class="fas fa-font"></i> Text</span>
      <span class="hbadge"><i class="fas fa-pen"></i> Draw</span>
      <span class="hbadge"><i class="fas fa-shapes"></i> Shapes</span>
      <span class="hbadge"><i class="fas fa-highlighter"></i> Highlight</span>
      <span class="hbadge"><i class="fas fa-image"></i> Image</span>
      <span class="hbadge"><i class="fas fa-lock"></i> Private</span>
    </div>
  </div>

  <!-- ── Upload ── -->
  <div class="upload-wrap" id="uploadWrap">
    <div id="dropZone" class="upload-area">
      <div class="upload-icon-wrapper">
        <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:34px;color:#dc2626"></i></div>
        <div class="icon-box"><i class="fas fa-pen-nib" style="font-size:28px;color:#dc2626"></i></div>
      </div>
      <h3 style="font-size:1.1rem;color:#1f2937;margin-bottom:.3rem">Drop your PDF to start editing</h3>
      <p style="color:#6b7280;font-size:.85rem">Add text, draw, highlight, insert shapes &amp; images — export a new PDF</p>
      <button id="selectBtn" class="btn-upload"><i class="fas fa-folder-open"></i> Choose PDF File</button>
      <div class="badges-container">
        <div class="badge-item"><i class="fas fa-lock"></i> 100% Private</div>
        <div class="badge-item"><i class="fas fa-bolt"></i> No Upload</div>
        <div class="badge-item"><i class="fas fa-gem"></i> Free</div>
      </div>
      <input type="file" id="fileInput" accept=".pdf" style="display:none">
    </div>
  </div>

  <!-- ── Editor (hidden until PDF loaded) ── -->
  <div id="editorWrap" class="hidden" style="display:flex;flex-direction:column;flex:1">

    <!-- Page nav bar -->
    <div class="page-nav-bar">
      <button class="pnb-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
      <span class="pnb-info">Page <span id="curPg">1</span> of <span id="totPg">1</span></span>
      <button class="pnb-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
      <div style="width:1px;height:20px;background:rgba(255,255,255,.15);margin:0 4px"></div>
      <button class="pnb-btn" id="zoomOutBtn"><i class="fas fa-search-minus"></i></button>
      <span class="zoom-val" id="zoomVal">100%</span>
      <button class="pnb-btn" id="zoomInBtn"><i class="fas fa-search-plus"></i></button>
      <button class="pnb-btn" id="zoomFitBtn"><i class="fas fa-expand-arrows-alt"></i> Fit</button>
      <div style="width:1px;height:20px;background:rgba(255,255,255,.15);margin:0 4px"></div>
      <button class="pnb-btn" id="undoBtn"><i class="fas fa-undo"></i> Undo</button>
      <button class="pnb-btn" id="redoBtn"><i class="fas fa-redo"></i> Redo</button>
      <div style="width:1px;height:20px;background:rgba(255,255,255,.15);margin:0 4px"></div>
      <button class="pnb-btn" id="exportBtn" style="background:#dc2626;color:white;border-radius:20px;padding:5px 14px">
        <i class="fas fa-download"></i> Export PDF
      </button>
      <button class="pnb-btn" id="newFileBtn" style="font-size:.72rem"><i class="fas fa-folder-open"></i> New File</button>
    </div>

    <div class="editor-wrap">

      <!-- ── Left Toolbar ── -->
      <div class="left-toolbar">
        <button class="tool-btn active" data-tool="select" data-tip="Select/Move"><i class="fas fa-mouse-pointer"></i></button>
        <div class="tool-sep"></div>
        <button class="tool-btn" data-tool="text" data-tip="Add Text"><i class="fas fa-font"></i></button>
        <button class="tool-btn" data-tool="highlight" data-tip="Highlight"><i class="fas fa-highlighter"></i></button>
        <div class="tool-sep"></div>
        <button class="tool-btn" data-tool="draw" data-tip="Freehand Draw"><i class="fas fa-pen"></i></button>
        <button class="tool-btn" data-tool="eraser" data-tip="Eraser"><i class="fas fa-eraser"></i></button>
        <div class="tool-sep"></div>
        <button class="tool-btn" data-tool="shape" data-tip="Shapes"><i class="fas fa-shapes"></i></button>
        <button class="tool-btn" data-tool="line" data-tip="Line/Arrow"><i class="fas fa-minus"></i></button>
        <div class="tool-sep"></div>
        <button class="tool-btn" data-tool="image" data-tip="Insert Image"><i class="fas fa-image"></i></button>
        <input type="file" id="imgInput" accept="image/*" style="display:none">
        <div class="tool-sep"></div>
        <button class="tool-btn" data-tool="whiteout" data-tip="White-out (Cover)"><i class="fas fa-square"></i></button>
      </div>

      <!-- ── Canvas Area ── -->
      <div class="canvas-area" id="canvasArea">
        <!-- Pages are dynamically inserted here -->
      </div>

      <!-- ── Right Panel ── -->
      <div class="right-panel" id="rightPanel">

        <!-- Tool Options -->
        <div class="rp-section" id="rpToolOpts">
          <div class="rp-title"><i class="fas fa-sliders-h"></i> Tool Options</div>
          <div id="toolOptsContent">
            <!-- Dynamic content per tool -->
          </div>
        </div>

        <!-- Actions -->
        <div class="rp-section">
          <div class="rp-title"><i class="fas fa-layer-group"></i> Page Actions</div>
          <button class="rp-btn danger" id="clearPageBtn"><i class="fas fa-trash-alt"></i> Clear This Page</button>
          <button class="rp-btn danger" id="clearAllBtn"><i class="fas fa-trash"></i> Clear All Pages</button>
        </div>

        <!-- Export -->
        <div class="rp-section">
          <div class="rp-title"><i class="fas fa-download"></i> Export</div>
          <div class="rp-row">
            <label class="ctrl-label">JPEG Quality</label>
            <select class="rp-select" id="exportQuality">
              <option value="0.95">Best (95%)</option>
              <option value="0.88" selected>High (88%)</option>
              <option value="0.75">Standard (75%)</option>
            </select>
          </div>
          <div class="rp-row">
            <label class="ctrl-label">Render Scale</label>
            <select class="rp-select" id="exportScale">
              <option value="1.5">Standard (1.5×)</option>
              <option value="2" selected>High (2×)</option>
              <option value="3">Ultra (3×)</option>
            </select>
          </div>
          <button class="rp-btn primary" id="exportBtn2"><i class="fas fa-download"></i> Export PDF</button>
          <div id="exportProgress" class="prog-wrap hidden">
            <div class="progress-bar-track"><div class="progress-bar-fill" id="expProgFill"></div></div>
            <div class="prog-pct" id="expProgPct">0%</div>
            <div class="prog-msg" id="expProgMsg">Processing…</div>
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
$js_content = file_get_contents('inc/partials/edit.js');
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
$tool_slug = 'edit-pdf';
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


