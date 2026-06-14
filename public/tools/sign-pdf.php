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
.settings-section{flex:1;min-width:270px;background:#fef2f2;border-radius:1.5rem;padding:1.5rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* ── Toolbar ─────────────────────────────────────────────────────────────── */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:1rem}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.nav-btn:hover:not(:disabled){background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.nav-btn.danger{background:#fff1f2;border-color:#fca5a5;color:#b91c1c}
.nav-btn.danger:hover{background:#fee2e2}
.page-info{font-size:.85rem;color:#6b7280;font-weight:500;padding:0 4px}
.sep{width:1px;height:24px;background:#fecaca;flex-shrink:0}

/* ── PDF Canvas Wrapper ──────────────────────────────────────────────────── */
.canvas-wrap{position:relative;background:#e5e7eb;border-radius:1rem;overflow:hidden;display:inline-block;max-width:100%;cursor:crosshair}
.canvas-wrap.mode-place{cursor:crosshair}
.canvas-wrap.mode-select{cursor:default}
canvas{display:block;max-width:100%}

/* ── Signature Placement Overlay ─────────────────────────────────────────── */
#sigOverlay{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none}

/* ── Placed Signature Box ────────────────────────────────────────────────── */
.sig-box{position:absolute;cursor:move;pointer-events:all;border:2px dashed rgba(220,38,38,.6);border-radius:4px;user-select:none;background:transparent}
.sig-box:hover{border-color:#dc2626}
.sig-box.selected{border-color:#dc2626;border-style:solid;box-shadow:0 0 0 2px rgba(220,38,38,.25)}
.sig-box img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}
.sig-handle{position:absolute;bottom:-6px;right:-6px;width:14px;height:14px;background:#dc2626;border:2px solid white;border-radius:3px;cursor:se-resize;z-index:10;pointer-events:all}
.sig-delete{position:absolute;top:-10px;right:-10px;width:20px;height:20px;background:#dc2626;border:2px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:10;font-size:.55rem;color:white;pointer-events:all;opacity:0;transition:opacity .15s}
.sig-box:hover .sig-delete,.sig-box.selected .sig-delete{opacity:1}

/* ── Ghost preview while placing ─────────────────────────────────────────── */
#placeGhost{position:absolute;pointer-events:none;opacity:.6;display:none;border:2px dashed #dc2626;border-radius:4px}
#placeGhost img{width:100%;height:100%;object-fit:contain;display:block}

/* ── Tabs ────────────────────────────────────────────────────────────────── */
.tabs{display:flex;gap:0;border-radius:12px;overflow:hidden;border:1px solid #fecaca;margin-bottom:1rem}
.tab-btn{flex:1;padding:.55rem .5rem;background:white;border:none;font-size:.8rem;font-weight:700;color:#9ca3af;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:6px}
.tab-btn:not(:last-child){border-right:1px solid #fecaca}
.tab-btn.active{background:#dc2626;color:white}
.tab-btn:hover:not(.active){background:#fef2f2;color:#dc2626}
.tab-panel{display:none}
.tab-panel.active{display:block}

/* ── Draw Signature Canvas ───────────────────────────────────────────────── */
.sig-canvas-wrap{background:white;border:2px solid #fecaca;border-radius:12px;overflow:hidden;position:relative}
#sigCanvas{display:block;width:100%;cursor:crosshair;touch-action:none}
.sig-canvas-placeholder{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#d1d5db;font-size:.85rem;font-weight:500;pointer-events:none;text-align:center;transition:opacity .2s}
.sig-canvas-wrap:has(canvas.has-ink) .sig-canvas-placeholder{opacity:0}

/* ── Type Signature ──────────────────────────────────────────────────────── */
.type-sig-input{width:100%;padding:.7rem .9rem;border:2px solid #fecaca;border-radius:12px;font-size:1.6rem;color:#1a1a1a;outline:none;transition:border-color .2s;font-family:'Dancing Script',cursive}
.type-sig-input:focus{border-color:#dc2626}
.font-row{display:flex;gap:6px;flex-wrap:wrap;margin-top:.6rem}
.font-chip{padding:5px 10px;border-radius:8px;border:2px solid #fecaca;background:white;font-size:.9rem;cursor:pointer;transition:all .2s;color:#374151}
.font-chip.active{border-color:#dc2626;background:#fef2f2;color:#dc2626}
.type-preview{margin-top:.8rem;background:white;border:1px solid #fecaca;border-radius:10px;padding:.6rem 1rem;min-height:52px;display:flex;align-items:center;justify-content:center;font-size:1.5rem;color:#1a1a1a;overflow:hidden}

/* ── Image Signature ─────────────────────────────────────────────────────── */
.img-drop-zone{background:white;border:2px dashed #fecaca;border-radius:12px;padding:1.5rem;text-align:center;cursor:pointer;transition:all .2s}
.img-drop-zone:hover,.img-drop-zone.drag-over{border-color:#dc2626;background:#fef2f2}
.img-drop-zone p{font-size:.82rem;color:#9ca3af;margin-top:.4rem}

/* ── Color + size controls ───────────────────────────────────────────────── */
.color-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:.5rem}
.color-swatch{width:26px;height:26px;border-radius:6px;cursor:pointer;border:3px solid transparent;transition:all .15s;flex-shrink:0}
.color-swatch.active{border-color:#dc2626;transform:scale(1.18)}
.pen-size-row{display:flex;gap:6px;align-items:center;margin-bottom:.8rem}
.pen-size-btn{width:28px;height:28px;border-radius:50%;background:white;border:2px solid #fecaca;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s}
.pen-size-btn.active{border-color:#dc2626;background:#fee2e2}
.pen-dot{background:#1a1a1a;border-radius:50%}

/* ── Use Signature button ────────────────────────────────────────────────── */
.btn-use-sig{background:#dc2626;border:none;padding:.7rem 1.2rem;border-radius:50px;font-size:.9rem;font-weight:700;color:white;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:8px;width:100%;justify-content:center;margin-top:.8rem}
.btn-use-sig:hover{background:#b91c1c;transform:translateY(-1px)}
.btn-use-sig:disabled{background:#fca5a5;cursor:not-allowed;transform:none}

/* ── Place hint ──────────────────────────────────────────────────────────── */
.place-hint{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:8px 12px;font-size:.78rem;color:#b91c1c;font-weight:600;display:flex;align-items:center;gap:8px;margin-bottom:1rem}

/* ── Placed list ─────────────────────────────────────────────────────────── */
.placed-list-label{font-size:.78rem;font-weight:700;color:#6b7280;margin-bottom:.5rem;display:flex;align-items:center;gap:6px}
.placed-item{background:white;border:1px solid #fecaca;border-radius:8px;padding:6px 10px;display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;font-size:.75rem;color:#374151;font-weight:600}
.placed-item-del{background:none;border:none;color:#fca5a5;cursor:pointer;font-size:.7rem;padding:2px 4px;border-radius:4px;transition:color .15s}
.placed-item-del:hover{color:#dc2626}

/* ── Settings ────────────────────────────────────────────────────────────── */
.setting-group{margin-bottom:1rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.88rem}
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

/* ── Utilities ───────────────────────────────────────────────────────────── */
.hidden{display:none!important}
.divider{height:1px;background:#fee2e2;margin:.7rem 0}

/* ── Responsive ──────────────────────────────────────────────────────────── */
@media(max-width:720px){
  .editor-layout{flex-direction:column}
  .main-content{padding:1rem}
  .header h1{font-size:1.3rem}
}
</style>
<!-- Cursive font for typed signatures -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Pacifico&family=Sacramento&family=Great+Vibes&display=swap" rel="stylesheet">
<div class="card">

  <!-- ── Header ── -->
  <div class="headert">
    <h1><i class="fas fa-signature"></i> PDF Sign Tool</h1>
    <p>Draw, type, or upload your signature — place it anywhere on your PDF pages</p>
  </div>

  <div class="main-content">

    <!-- ── Upload Area ── -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-signature" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3 style="font-size:1.2rem;color:#1f2937;margin-bottom:.4rem">Drop your PDF here to sign</h3>
        <p style="color:#6b7280;font-size:.9rem">Draw, type, or upload a signature — place it on any page, then export</p>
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
        <span class="stats-item"><i class="fas fa-signature"></i> <span id="totalSigsDisplay">0</span> signatures placed</span>
        <span class="stats-item"><i class="fas fa-file-alt"></i> <span id="pagesSigsDisplay">0</span> pages signed</span>
      </div>

      <div class="editor-layout">

        <!-- ── Canvas / PDF View ── -->
        <div class="canvas-section">

          <!-- Page nav toolbar -->
          <div class="toolbar">
            <button class="nav-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
            <span class="page-info">Page <span id="curPageNum">1</span> of <span id="totalPagesEl">1</span></span>
            <button class="nav-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
            <div class="sep"></div>
            <button class="nav-btn danger" id="clearPageBtn"><i class="fas fa-trash-alt"></i> Clear Page</button>
          </div>

          <!-- Canvas -->
          <div class="canvas-wrap mode-place" id="canvasWrap">
            <canvas id="pageCanvas"></canvas>
            <div id="sigOverlay"></div>
            <div id="placeGhost"><img id="placeGhostImg" src="" alt=""></div>
          </div>

          <div style="margin-top:.5rem;font-size:.75rem;color:#9ca3af;display:flex;align-items:center;gap:6px">
            <i class="fas fa-info-circle" style="color:#fca5a5"></i>
            <span id="canvasHintText">Create or select a signature in the panel → then click on the page to place it</span>
          </div>
        </div>

        <!-- ── Right Sidebar ── -->
        <div class="settings-section">

          <!-- ══ Step 1: Create signature ══ -->
          <div class="section-title"><i class="fas fa-pen-nib"></i> 1. Create Signature</div>

          <!-- Tabs: Draw / Type / Image -->
          <div class="tabs">
            <button class="tab-btn active" data-tab="draw"><i class="fas fa-pen-nib"></i> Draw</button>
            <button class="tab-btn" data-tab="type"><i class="fas fa-keyboard"></i> Type</button>
            <button class="tab-btn" data-tab="image"><i class="fas fa-image"></i> Image</button>
          </div>

          <!-- ── Draw Tab ── -->
          <div class="tab-panel active" id="tab-draw">
            <!-- Pen color -->
            <div class="color-row" id="penColorRow">
              <div class="color-swatch active" data-color="#1a1a1a" style="background:#1a1a1a" title="Black"></div>
              <div class="color-swatch" data-color="#dc2626" style="background:#dc2626" title="Red"></div>
              <div class="color-swatch" data-color="#1d4ed8" style="background:#1d4ed8" title="Blue"></div>
              <div class="color-swatch" data-color="#15803d" style="background:#15803d" title="Green"></div>
            </div>
            <!-- Pen size -->
            <div class="pen-size-row">
              <span style="font-size:.72rem;color:#6b7280;font-weight:600;margin-right:4px">Size:</span>
              <button class="pen-size-btn" data-size="2"><div class="pen-dot" style="width:4px;height:4px"></div></button>
              <button class="pen-size-btn active" data-size="3"><div class="pen-dot" style="width:6px;height:6px"></div></button>
              <button class="pen-size-btn" data-size="5"><div class="pen-dot" style="width:9px;height:9px"></div></button>
              <button class="pen-size-btn" data-size="8"><div class="pen-dot" style="width:13px;height:13px"></div></button>
            </div>
            <!-- Canvas -->
            <div class="sig-canvas-wrap">
              <canvas id="sigCanvas" width="300" height="130"></canvas>
              <div class="sig-canvas-placeholder">
                <i class="fas fa-pen-nib" style="font-size:1.2rem;color:#e5e7eb;display:block;margin-bottom:4px"></i>
                Sign here
              </div>
            </div>
            <div style="display:flex;gap:8px;margin-top:.5rem">
              <button class="nav-btn" id="clearSigCanvasBtn" style="flex:1;justify-content:center"><i class="fas fa-undo"></i> Clear</button>
            </div>
            <button class="btn-use-sig" id="useDrawSigBtn"><i class="fas fa-check"></i> Use This Signature</button>
          </div>

          <!-- ── Type Tab ── -->
          <div class="tab-panel" id="tab-type">
            <div class="setting-group" style="margin-bottom:.5rem">
              <label>Your name or initials</label>
              <input type="text" class="type-sig-input" id="typeSigInput" placeholder="e.g. John Smith" maxlength="60">
            </div>
            <!-- Font choices -->
            <div style="font-size:.75rem;font-weight:600;color:#6b7280;margin-bottom:.4rem">Style</div>
            <div class="font-row" id="fontRow">
              <button class="font-chip active" data-font="'Dancing Script', cursive" style="font-family:'Dancing Script',cursive">Script</button>
              <button class="font-chip" data-font="'Pacifico', cursive" style="font-family:'Pacifico',cursive">Round</button>
              <button class="font-chip" data-font="'Sacramento', cursive" style="font-family:'Sacramento',cursive">Elegant</button>
              <button class="font-chip" data-font="'Great Vibes', cursive" style="font-family:'Great Vibes',cursive">Formal</button>
            </div>
            <!-- Color -->
            <div class="color-row" id="typeColorRow" style="margin-top:.5rem">
              <div class="color-swatch active" data-color="#1a1a1a" style="background:#1a1a1a"></div>
              <div class="color-swatch" data-color="#dc2626" style="background:#dc2626"></div>
              <div class="color-swatch" data-color="#1d4ed8" style="background:#1d4ed8"></div>
              <div class="color-swatch" data-color="#15803d" style="background:#15803d"></div>
            </div>
            <!-- Preview -->
            <div class="type-preview" id="typePreview" style="font-family:'Dancing Script',cursive;color:#1a1a1a">Your signature</div>
            <button class="btn-use-sig" id="useTypeSigBtn"><i class="fas fa-check"></i> Use This Signature</button>
          </div>

          <!-- ── Image Tab ── -->
          <div class="tab-panel" id="tab-image">
            <div class="img-drop-zone" id="imgDropZone">
              <i class="fas fa-cloud-upload-alt" style="font-size:1.8rem;color:#fca5a5"></i>
              <p>Drop a PNG / JPG here<br>or click to browse</p>
              <input type="file" id="sigImageInput" accept="image/png,image/jpeg,image/svg+xml,image/webp" style="display:none">
            </div>
            <div id="imgPreviewWrap" class="hidden" style="margin-top:.7rem;text-align:center">
              <img id="imgPreview" src="" alt="Signature preview" style="max-width:100%;max-height:80px;border:1px solid #fecaca;border-radius:8px;background:#f9fafb;padding:4px">
              <div style="margin-top:.4rem">
                <button class="nav-btn" id="clearImgBtn" style="font-size:.75rem"><i class="fas fa-redo"></i> Change Image</button>
              </div>
            </div>
            <button class="btn-use-sig" id="useImgSigBtn" disabled><i class="fas fa-check"></i> Use This Signature</button>
          </div>

          <div class="divider"></div>

          <!-- ══ Step 2: Active signature preview ══ -->
          <div class="section-title" style="margin-top:.2rem"><i class="fas fa-mouse-pointer"></i> 2. Place on Page</div>

          <div id="noSigMsg" class="place-hint">
            <i class="fas fa-arrow-up"></i> Create a signature above first
          </div>
          <div id="hasSigMsg" class="place-hint hidden" style="background:#f0fdf4;border-color:#bbf7d0;color:#15803d">
            <i class="fas fa-check-circle"></i> Click anywhere on the PDF page to place your signature
          </div>

          <!-- Active sig thumbnail -->
          <div id="activeSigThumb" class="hidden" style="background:white;border:1px solid #fecaca;border-radius:10px;padding:8px;text-align:center;margin-bottom:.8rem">
            <img id="activeSigImg" src="" alt="" style="max-height:50px;max-width:100%;object-fit:contain">
            <div style="font-size:.7rem;color:#9ca3af;margin-top:4px">Active signature — click page to place</div>
          </div>

          <div class="divider"></div>

          <!-- ══ Placed Signatures list ══ -->
          <div class="section-title" style="margin-top:.2rem"><i class="fas fa-list"></i> Placed Signatures</div>
          <div id="placedList"><div style="font-size:.78rem;color:#9ca3af;text-align:center;padding:.5rem 0">None placed yet</div></div>

          <div class="divider"></div>

          <!-- Output -->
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

          <button id="exportBtn" class="btn-convert">
            <i class="fas fa-file-export"></i> Export Signed PDF
          </button>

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

          <button id="signAnotherBtn" class="btn-secondary hidden">
            <i class="fas fa-plus"></i> Sign Another PDF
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
$js_content = file_get_contents('inc/partials/104.js');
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
$tool_slug = 'sign-pdf';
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