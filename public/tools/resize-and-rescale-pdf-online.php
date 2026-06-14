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
$tool_slug = 'resize-and-rescale-pdf-online';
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
.preview-section{flex:2;min-width:300px}
.settings-section{flex:1;min-width:270px;background:#fef2f2;border-radius:1.5rem;padding:1.5rem;height:fit-content;position:sticky;top:1rem}
.section-title{font-weight:700;font-size:1.15rem;color:#dc2626;margin-bottom:1rem;display:flex;align-items:center;gap:8px;border-left:4px solid #dc2626;padding-left:10px}

/* ── Toolbar ─────────────────────────────────────────────────────────────── */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:1rem}
.nav-btn{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:6px 14px;border-radius:30px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.nav-btn:hover:not(:disabled){background:#fee2e2}
.nav-btn:disabled{opacity:.4;cursor:not-allowed}
.page-info{font-size:.85rem;color:#6b7280;font-weight:500;padding:0 4px}
.sep{width:1px;height:24px;background:#fecaca;flex-shrink:0}

/* ── Preview Canvas ──────────────────────────────────────────────────────── */
.preview-wrap{background:#d1d5db;border-radius:1rem;padding:1.5rem;display:flex;align-items:center;justify-content:center;min-height:300px;position:relative;overflow:hidden}
.preview-inner{position:relative;display:flex;align-items:flex-start;justify-content:center;gap:2rem;flex-wrap:wrap;width:100%}

/* Individual page preview card */
.page-preview-card{background:white;border-radius:.5rem;box-shadow:0 4px 16px rgba(0,0,0,.15);overflow:hidden;flex-shrink:0;position:relative;transition:box-shadow .2s}
.page-preview-card canvas{display:block}
.page-preview-card .page-label{position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.55);color:white;font-size:.65rem;font-weight:700;text-align:center;padding:3px 0}

/* Result size badge */
.size-badge{background:#dc2626;color:white;font-size:.65rem;font-weight:700;padding:3px 8px;border-radius:6px;position:absolute;top:6px;right:6px;white-space:nowrap}

/* ── Before/After Comparison ─────────────────────────────────────────────── */
.compare-row{display:flex;gap:1.2rem;flex-wrap:wrap;margin-bottom:1rem}
.compare-box{flex:1;min-width:120px;background:white;border:1px solid #fecaca;border-radius:12px;padding:.8rem 1rem;text-align:center}
.compare-label{font-size:.7rem;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:.05em;margin-bottom:.3rem}
.compare-value{font-size:1.05rem;font-weight:800;color:#dc2626}
.compare-sub{font-size:.7rem;color:#9ca3af;margin-top:2px}
.arrow-icon{display:flex;align-items:center;justify-content:center;font-size:1.2rem;color:#fca5a5;padding-top:1.2rem;flex-shrink:0}

/* ── Settings ────────────────────────────────────────────────────────────── */
.setting-group{margin-bottom:1rem}
.setting-group label{font-weight:600;display:block;margin-bottom:.4rem;color:#1f2937;font-size:.82rem}
select,input[type=number],input[type=text]{width:100%;padding:.6rem .8rem;border-radius:10px;border:1px solid #fecaca;background:white;font-size:.88rem;outline:none;transition:border-color .2s}
select:focus,input:focus{border-color:#dc2626}

/* Preset paper size buttons */
.preset-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:.8rem}
.preset-btn{padding:.5rem .3rem;border-radius:10px;border:2px solid #fecaca;background:white;font-size:.75rem;font-weight:700;color:#374151;cursor:pointer;transition:all .2s;text-align:center;line-height:1.2}
.preset-btn:hover{border-color:#f87171;background:#fef2f2;color:#dc2626}
.preset-btn.active{border-color:#dc2626;background:#fef2f2;color:#dc2626}
.preset-btn .preset-sub{display:block;font-size:.6rem;font-weight:500;color:#9ca3af;margin-top:2px}
.preset-btn.active .preset-sub{color:#fca5a5}

/* Custom dims row */
.dims-row{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center;margin-bottom:.5rem}
.dims-row .dims-x{font-size:.8rem;color:#9ca3af;text-align:center}

/* Fit mode */
.fit-row{display:flex;gap:6px;flex-wrap:wrap}
.fit-btn{flex:1;padding:.5rem .4rem;border-radius:10px;border:2px solid #fecaca;background:white;font-size:.75rem;font-weight:700;color:#374151;cursor:pointer;transition:all .2s;text-align:center;white-space:nowrap}
.fit-btn:hover{border-color:#f87171;background:#fef2f2}
.fit-btn.active{border-color:#dc2626;background:#fef2f2;color:#dc2626}

/* Orientation row */
.orient-row{display:flex;gap:8px}
.orient-btn{flex:1;padding:.55rem;border-radius:10px;border:2px solid #fecaca;background:white;font-size:.78rem;font-weight:700;cursor:pointer;transition:all .2s;display:flex;flex-direction:column;align-items:center;gap:4px;color:#6b7280}
.orient-btn i{font-size:1rem}
.orient-btn:hover{border-color:#f87171;background:#fef2f2}
.orient-btn.active{border-color:#dc2626;background:#fef2f2;color:#dc2626}

/* Margin input */
.input-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.input-group{display:flex;flex-direction:column;gap:3px}
.input-group label{font-size:.72rem;color:#6b7280;font-weight:600}
.input-group input{padding:.5rem .7rem;font-size:.82rem}

/* BG color */
.bg-color-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.bg-swatch{width:26px;height:26px;border-radius:6px;cursor:pointer;border:3px solid transparent;transition:all .15s;flex-shrink:0}
.bg-swatch.active{border-color:#dc2626;transform:scale(1.15)}
.bg-swatch.white{background:white;border:3px solid #e5e7eb}
.bg-swatch.white.active{border-color:#dc2626}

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

/* ── Page thumb grid (multi-page strip) ──────────────────────────────────── */
.thumb-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px;margin-top:1rem;scroll-snap-type:x mandatory}
.thumb-strip::-webkit-scrollbar{height:4px}
.thumb-strip::-webkit-scrollbar-thumb{background:#fecaca;border-radius:4px}
.thumb-card{flex-shrink:0;width:80px;border-radius:8px;overflow:hidden;border:2px solid #e5e7eb;cursor:pointer;transition:all .2s;scroll-snap-align:start;position:relative}
.thumb-card:hover{border-color:#f87171}
.thumb-card.active{border-color:#dc2626;box-shadow:0 0 0 2px rgba(220,38,38,.25)}
.thumb-card canvas{width:100%;display:block}
.thumb-card .thumb-num{font-size:.6rem;font-weight:700;text-align:center;background:#f3f4f6;color:#6b7280;padding:2px 0}

/* ── Utilities ───────────────────────────────────────────────────────────── */
.hidden{display:none!important}
.divider{height:1px;background:#fee2e2;margin:.7rem 0}

/* ── Responsive ──────────────────────────────────────────────────────────── */
@media(max-width:720px){
  .editor-layout{flex-direction:column}
  .main-content{padding:1rem}
  .header h1{font-size:1.3rem}
  .preset-grid{grid-template-columns:repeat(2,1fr)}
}
</style>

<div class="card">

  <!-- ── Header ── -->
  <div class="headert">
    <h1>PDF Rescale & Resizer Online Tool</h1>
    <p>Resize every page to a standard format or custom dimensions — with fit, fill, or stretch options</p>
   
  </div>

  <div class="main-content">

    <!-- ── Upload Area ── -->
    <div id="uploadAreaWrapper">
      <div id="dropZone" class="upload-area">
        <div class="upload-icon-wrapper">
          <div class="icon-box"><i class="fas fa-file-pdf" style="font-size:36px;color:#dc2626"></i></div>
          <div class="icon-box"><i class="fas fa-expand-arrows-alt" style="font-size:30px;color:#dc2626"></i></div>
        </div>
        <h3 style="font-size:1.2rem;color:#1f2937;margin-bottom:.4rem">Drop your PDF here to rescale</h3>
        <p style="color:#6b7280;font-size:.9rem">Resize pages to A4, Letter, Legal, or any custom size</p>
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

      <!-- Stats -->
      <div class="stats-bar">
        <span class="stats-item"><i class="fas fa-file-pdf"></i> <span id="fileNameDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-copy"></i> <span id="pageCountDisplay">0</span> pages</span>
        <span class="stats-item"><i class="fas fa-ruler-combined"></i> Original: <span id="origSizeDisplay">-</span></span>
        <span class="stats-item"><i class="fas fa-expand-arrows-alt"></i> Output: <span id="outSizeDisplay">-</span></span>
      </div>

      <div class="editor-layout">

        <!-- ── Preview Panel ── -->
        <div class="preview-section">

          <!-- Page nav -->
          <div class="toolbar">
            <button class="nav-btn" id="prevBtn"><i class="fas fa-chevron-left"></i> Prev</button>
            <span class="page-info">Page <span id="curPageNum">1</span> of <span id="totalPagesEl">1</span></span>
            <button class="nav-btn" id="nextBtn">Next <i class="fas fa-chevron-right"></i></button>
            <div class="sep"></div>
            <span style="font-size:.8rem;color:#9ca3af;font-weight:500"><i class="fas fa-eye"></i> Live Preview</span>
          </div>

          <!-- Before / After comparison -->
          <div class="compare-row">
            <div class="compare-box">
              <div class="compare-label">Original Size</div>
              <div class="compare-value" id="cmpOrigW">—</div>
              <div class="compare-sub" id="cmpOrigH">—</div>
            </div>
            <div class="arrow-icon"><i class="fas fa-arrow-right"></i></div>
            <div class="compare-box">
              <div class="compare-label">Output Size</div>
              <div class="compare-value" id="cmpOutW">—</div>
              <div class="compare-sub" id="cmpOutH">—</div>
            </div>
          </div>

          <!-- Live preview canvas -->
          <div class="preview-wrap" id="previewWrap">
            <div class="preview-inner" id="previewInner">
              <div style="color:#9ca3af;font-size:.9rem"><i class="fas fa-spinner fa-spin"></i> Loading…</div>
            </div>
          </div>

          <!-- Thumb strip for multi-page -->
          <div class="thumb-strip" id="thumbStrip"></div>
        </div>

        <!-- ── Settings Sidebar ── -->
        <div class="settings-section">
          <div class="section-title"><i class="fas fa-ruler-combined"></i> Output Size</div>

          <!-- Preset paper sizes -->
          <div class="preset-grid" id="presetGrid">
            <button class="preset-btn active" data-w="210" data-h="297" data-name="A4">A4<span class="preset-sub">210×297 mm</span></button>
            <button class="preset-btn" data-w="148" data-h="210" data-name="A5">A5<span class="preset-sub">148×210 mm</span></button>
            <button class="preset-btn" data-w="297" data-h="420" data-name="A3">A3<span class="preset-sub">297×420 mm</span></button>
            <button class="preset-btn" data-w="215.9" data-h="279.4" data-name="Letter">Letter<span class="preset-sub">8.5×11 in</span></button>
            <button class="preset-btn" data-w="215.9" data-h="355.6" data-name="Legal">Legal<span class="preset-sub">8.5×14 in</span></button>
            <button class="preset-btn" data-w="279.4" data-h="431.8" data-name="Tabloid">Tabloid<span class="preset-sub">11×17 in</span></button>
            <button class="preset-btn" data-w="100" data-h="150" data-name="4×6">4×6<span class="preset-sub">Photo</span></button>
            <button class="preset-btn" data-w="127" data-h="178" data-name="5×7">5×7<span class="preset-sub">Photo</span></button>
            <button class="preset-btn" data-w="0" data-h="0" data-name="Custom">Custom<span class="preset-sub">Enter size</span></button>
          </div>

          <!-- Custom dimension inputs -->
          <div class="dims-row" id="customDimsRow" style="display:none">
            <div class="input-group">
              <label>Width (mm)</label>
              <input type="number" id="customW" min="10" max="2000" value="210" step="0.5">
            </div>
            <div class="dims-x">×</div>
            <div class="input-group">
              <label>Height (mm)</label>
              <input type="number" id="customH" min="10" max="2000" value="297" step="0.5">
            </div>
          </div>

          <div class="divider"></div>

          <!-- Orientation -->
          <div class="setting-group">
            <label><i class="fas fa-mobile-alt"></i> Orientation</label>
            <div class="orient-row">
              <button class="orient-btn active" id="orientPort">
                <i class="fas fa-file-alt"></i>
                <span>Portrait</span>
              </button>
              <button class="orient-btn" id="orientLand">
                <i class="fas fa-file-alt fa-rotate-90"></i>
                <span>Landscape</span>
              </button>
              <button class="orient-btn" id="orientAuto">
                <i class="fas fa-magic"></i>
                <span>Auto</span>
              </button>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Fit mode -->
          <div class="setting-group">
            <label><i class="fas fa-compress-alt"></i> Fit Mode</label>
            <div class="fit-row">
              <button class="fit-btn active" data-fit="fit" title="Scale content to fit within the page, keeping aspect ratio">
                <i class="fas fa-compress-alt"></i> Fit
              </button>
              <button class="fit-btn" data-fit="fill" title="Scale content to fill the page, may crop edges">
                <i class="fas fa-expand-alt"></i> Fill
              </button>
              <button class="fit-btn" data-fit="stretch" title="Stretch content to exactly fill the page, ignoring aspect ratio">
                <i class="fas fa-arrows-alt"></i> Stretch
              </button>
            </div>
            <div id="fitHint" style="font-size:.72rem;color:#9ca3af;margin-top:.4rem">
              <i class="fas fa-info-circle" style="color:#fca5a5"></i>
              <span id="fitHintText">Fit: scales content to fit, preserving aspect ratio</span>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Margins -->
          <div class="setting-group">
            <label><i class="fas fa-border-all"></i> Page Margins (mm)</label>
            <div class="input-row">
              <div class="input-group"><label>Top</label><input type="number" id="mTop"    min="0" max="100" value="0" step="1"></div>
              <div class="input-group"><label>Bottom</label><input type="number" id="mBottom" min="0" max="100" value="0" step="1"></div>
              <div class="input-group"><label>Left</label><input type="number" id="mLeft"   min="0" max="100" value="0" step="1"></div>
              <div class="input-group"><label>Right</label><input type="number" id="mRight"  min="0" max="100" value="0" step="1"></div>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Background color -->
          <div class="setting-group">
            <label><i class="fas fa-fill-drip"></i> Background Color</label>
            <div class="bg-color-row">
              <div class="bg-swatch white active" data-color="#ffffff" title="White"></div>
              <div class="bg-swatch active" data-color="#f3f4f6" style="background:#f3f4f6" title="Light Grey"></div>
              <div class="bg-swatch" data-color="#1f2937" style="background:#1f2937" title="Dark"></div>
              <div class="bg-swatch" data-color="#fef2f2" style="background:#fef2f2;border:1px solid #fecaca" title="Light Red"></div>
              <div style="display:flex;align-items:center;gap:6px;margin-left:4px">
                <input type="color" id="bgColorPicker" value="#ffffff" style="width:28px;height:28px;border-radius:6px;border:2px solid #fecaca;cursor:pointer;padding:1px">
              </div>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Render quality -->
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

          <!-- Preview refresh -->
          <button class="action-btn" id="refreshPreviewBtn">
            <i class="fas fa-sync-alt"></i>
            <span class="action-label">Refresh Preview</span>
            <span class="action-hint">See changes</span>
          </button>

          <!-- Export -->
          <button id="exportBtn" class="btn-convert">
            <i class="fas fa-download"></i> Export Rescaled PDF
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

          <button id="rescaleAnotherBtn" class="btn-secondary hidden">
            <i class="fas fa-plus"></i> Rescale Another PDF
          </button>
        </div>

      </div>
    </div>
  </div>
</div>

<!-- jsPDF -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
   <script>
<?php
// Read the JS file content and embed it directly
$js_content = file_get_contents('inc/partials/102.js');
echo $js_content;
?>
</script>
    </main> 
    <?php include_once '../../includes/footer.php'; ?>